---
layout: article
author: meow
title: "在飞牛 fnOS 上自建 RustDesk 服务端，从内网注册到外网接入"
description: "用 Docker Compose 部署 VantDesk，在 Lucky 配置 HTTPS、IPv4 和 IPv6，让 Mac 接入自己的 ID 服务器。附可下载的配置文件、飞牛操作截图和设备注册失败的排查记录。"
category: 系统运维
tags: [RustDesk, fnOS, Docker, NAS, Lucky]
type: article
---

我想在外面用 Mac 连回家里的电脑，家里那台 J4125 正好一直开着，就让它跑 RustDesk 服务端。搭完以后，浏览器能进后台，Mac 能登录账号，主界面却一直停在「正在接入 RustDesk 网络中」。最后让我走出这个死胡同的，是先把域名放到一边，直接用内网地址注册一次。

<!--more-->

这篇按我希望自己第一次搭建时能看到的顺序写。先让两台电脑在家里互相找到，再给它们加上账号、权限和外网入口。如果你已经装好了服务端，只想解决「正在接入」，可以直接翻到最后的排障表。

[下载本文的 VantDesk 部署包（ZIP）](/assets/downloads/rustdesk-lucky/vantdesk.zip)。里面有 `compose.yaml`、`.env.example` 和一份安装说明。密码留空，密钥由你自己的服务器生成。已有数据的读者请先备份，别拿这份新装模板覆盖原项目。

## 开始前，先看家里的网络

我用的是飞牛 fnOS、Intel J4125、Docker Compose 和 Lucky。服务端选了 [VantDesk v1.0.11](https://github.com/wirh/vantdesk/releases/tag/v1.0.11)，客户端是 [RustDesk 1.5.5](https://github.com/rustdesk/rustdesk/releases/tag/1.5.5)。示例按 x86_64 的 NAS 写。其他架构先确认镜像支持自己的 CPU。

这次选 VantDesk，主要是想给家里人单独建账号，再指定各自能连哪台电脑。它是一个开源服务端项目，和官方收费的 RustDesk Server Pro 分开维护。只想自己连一台电脑，也可以用官方开源服务端，本文的账号和授权页面则只适用于 VantDesk。

![按局域网、公网 IPv4 和 IPv6 三种条件选择配置步骤](/assets/images/posts/rustdesk-lucky/plan.svg)

在飞牛的应用中心安装 Docker 和 Lucky，打开一次，确认 Docker 能看到 Compose 项目管理，Lucky 能进 Web 服务。还需要准备两台装了 RustDesk 的设备。一台在手边发起连接，另一台留在家里接受连接。NAS 负责帮它们见面，除非你就是要控制 NAS 桌面，否则不用在 NAS 上装桌面客户端。

先在路由器的设备列表里找到 NAS，给它做地址保留。记下下面几项，后面会反复用到。

| 要记下的值 | 本文示例 | 去哪里找 |
| --- | --- | --- |
| NAS 的内网 IPv4 | `192.0.2.10` | 飞牛网络设置里正在使用的有线网卡 |
| 服务域名 | `rd.example.com` | 自己管理的域名下新建的子域名 |
| HTTPS 端口 | `99` | Lucky 的 HTTPS 主规则，我复用了已有端口 |
| 控制台域名 | `rd-admin.example.com` | 可选，先不用配 |

**示例 IP 和域名是给文档用的，不能原样照抄。** 先确认家里没有把 NAS 整机暴露为 DMZ 主机，也没有旧规则转发下文的端口。管理员建好前，先别把服务放到公网。

如果计划从外面连回家，打开路由器的「外网状态」，把 WAN IPv4 和家里设备查到的公网出口 IPv4 对一下。两者不一致时，先查光猫是否也在做路由、运营商是否给了共享地址。拿不到可入站的公网 IPv4，可以先用 ZeroTier 让两端和 NAS 进入同一虚拟网络，或在两端都有可用 IPv6 时走 IPv6。只在路由器里填端口解决不了上游网络的限制。

## 三个容器分别做什么

![账号登录经过 Lucky 到 API，设备注册交给 hbbs，直连失败时由 hbbr 中继](/assets/images/posts/rustdesk-lucky/routes.svg)

`hbbs` 负责设备注册和查找。这一版还在里面提供账号 API 和管理后台。`hbbr` 负责转发两端无法直连时的数据。`db` 是 PostgreSQL，保存账号、设备等记录。

有个区别值得先记住。账号密码用来登录服务，设备 ID 用来找到电脑。找到电脑后，被控端还要允许这次访问。看到登录成功，暂时只能说明第一件事办好了。

## 第一次部署，只把服务开在家里

下面两条路选一条。用飞牛界面可以避免在终端里编辑长文件。希望从头到尾复制命令的读者直接选第二条。两种方法最后都需要在 NAS 上执行几条命令，便于按顺序启动、取出公钥。

### 路线一：从飞牛的 Docker 项目开始

打开「Docker → Compose」，点右上角「新增项目」。截图里有一个已经运行的 vantdesk，第一次部署时这里可能是空的。

![飞牛 Docker 的 Compose 页，右上角是新增项目](/assets/images/posts/rustdesk-lucky/docker.png)

项目名可以填 `vantdesk`，路径选一个新建的空文件夹。把这个目录的实际路径记下来。项目来源默认可以上传文件，选这个方式就把下载包里的 `compose.yaml` 改名为 `docker-compose.yml` 再选中它。

![飞牛创建项目窗口，选择项目目录和上传 docker-compose.yml 的位置](/assets/images/posts/rustdesk-lucky/add.png)

也可以选「创建 docker-compose.yml」，在编辑框里粘贴下载包中 YAML 的完整内容。两种来源选一个，目录里只留一份 Compose 文件。**先取消勾选「创建项目后立即启动」**，此时还没填数据库密码。

![选择创建 docker-compose.yml 后出现代码编辑区，底部立即启动未勾选](/assets/images/posts/rustdesk-lucky/edit.png)

如果界面在保存前要求补齐变量，先按下一节在项目目录生成 `.env`。不同版本的飞牛对环境文件的读取方式可能不同，遇到变量为空的提示，直接从该目录使用命令行启动即可，别再创建第二个项目。

### 路线二：通过 SSH 放入文件

在飞牛系统设置里找到 SSH 服务，仅在可信网络开启。Mac 打开「终端」，Windows 打开 PowerShell。以下命令里的 `user` 换成能管理 Docker 的 NAS 用户，地址也要换。首次连接先核对主机信息。输入密码时终端不显示字符，输完回车即可。

```bash
ssh user@192.0.2.10
```

登录后执行下面两条命令。能看到版本号和容器列表，说明可以继续。遇到权限错误先检查用户的 Docker 管理权限，不要为了省事给所有人开放 Docker 套接字。

```bash
docker compose version
docker ps
```

在飞牛文件管理器里新建一个自己有权限的目录，上传解压后的 `compose.yaml`。回到 NAS 终端，用 `cd` 进入这个目录。用界面创建项目时，项目名请与目录名保持一致，避免命令行另起一套容器。下面的路径只是写法示例，先换成自己的。走图形界面路线的读者也从这里继续。

```bash
cd "/你的存储路径/docker/vantdesk"
pwd
ls -la
```

### 两条路线在这里汇合

先看 `ls -la` 的结果。目录里要有一份 Compose 文件。如果已经有 `.env`，停下来确认自己进的是新目录，别覆盖旧密码。

把下面第一行的 IP 换成 NAS 的内网 IPv4。首次测试让 `RD_HOST` 也用这个地址。整段在 NAS 终端里执行，数据库密码会在本机随机生成。

```bash
NAS_IP=192.0.2.10
umask 077
if [ ! -e .env ]; then
  password=$(openssl rand -hex 32) &&
    printf 'NAS_IP=%s\nRD_HOST=%s\nDB_PASSWORD=%s\n' \
      "$NAS_IP" "$NAS_IP" "$password" > .env
  unset password
fi
docker compose config -q
docker compose config --services
```

第一条 Compose 检查成功时通常没有输出。第二条应列出 `db`、`hbbs` 和 `hbbr`。如果报缺少变量，先看文件是否误存成 `.env.txt`。想手填时可以复制包里的 `.env.example` 为 `.env`，数据库密码填写自己生成的 64 位十六进制字符串，别把文件截图发到群里。

下面是下载包里的完整配置，方便对照端口。用过下载包就不用再复制了。

```yaml
services:
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: vantdesk
      POSTGRES_USER: vantdesk
      POSTGRES_PASSWORD: ${DB_PASSWORD:?}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "vantdesk", "-d", "vantdesk"]
      interval: 5s
      retries: 12

  hbbs:
    image: ghcr.io/wirh/vantdesk-classic:v1.0.11
    restart: unless-stopped
    working_dir: /root
    depends_on:
      db:
        condition: service_healthy
    environment:
      DATABASE_URL: postgres://vantdesk:${DB_PASSWORD:?}@db:5432/vantdesk
    command: ["hbbs", "-k", "_", "-r", "${RD_HOST:?}:21117",
              "--console-listen", "0.0.0.0:21120"]
    volumes:
      - state:/root
    ports:
      - "127.0.0.1:21114:21114"
      - "127.0.0.1:21120:21120"
      - "${NAS_IP:?}:21115:21115"
      - "${NAS_IP:?}:21116:21116"
      - "${NAS_IP:?}:21116:21116/udp"

  hbbr:
    image: ghcr.io/wirh/vantdesk-classic:v1.0.11
    restart: unless-stopped
    working_dir: /root
    command: ["hbbr", "-k", "_"]
    volumes:
      - state:/root
    ports:
      - "${NAS_IP:?}:21117:21117"

volumes:
  state:
  pgdata:
```

### 启动注册服务，取出公钥，再启动中继

先让数据库和注册服务起来。

```bash
docker compose up -d hbbs
docker compose ps
```

等 `db` 显示 `healthy`、`hbbs` 持续运行，再执行下面两行。它们把容器里的公钥复制到 NAS 当前目录，然后用 NAS 自带的 `cat` 显示。把输出单独保存，稍后要填进两台客户端的 Key。

```bash
docker compose cp hbbs:/root/id_ed25519.pub ./id_ed25519.pub
cat ./id_ed25519.pub
```

**只复制文件名带 `.pub` 的公钥。** 同名但没有后缀的文件是私钥。两者不能混用。我在这版镜像里直接执行 `docker compose exec hbbs cat`，得到的只有 `executable file not found`。精简镜像里没装这个工具。

拿到公钥后再启动中继，让它读取同一份服务端密钥。

```bash
docker compose up -d hbbr
docker compose ps
curl -fsS http://127.0.0.1:21114/api/login-options
```

这时应当有三个运行中的容器，最后一条命令会返回 JSON。这里的 `127.0.0.1` 指 NAS 自己，所以这条命令要在 SSH 窗口里运行。如果容器一直重启，先看 `docker compose logs --tail 30 hbbs`，别急着开公网端口。

## 注册第一个管理员

**谁先注册，谁就是管理员。** 先从内网办完这件事，后台没有必要和客户端 API 一起公开。

另开一个电脑终端，先试下面这条 SSH 隧道命令。连接后窗口没有新提示是正常的，保持它开着。在同一台电脑的浏览器里打开 `http://127.0.0.1:21120/console/register`。这次电脑上的回环地址通过隧道通到了 NAS。

```bash
ssh -N -L 127.0.0.1:21120:127.0.0.1:21120 user@192.0.2.10
```

如果出现 `administratively prohibited`，就和我当时的情况一样。可以在自己的 ZeroTier 网络操作。没有 ZeroTier 时，确认 NAS 只在可信家庭网可达、没有公网转发，再给 `hbbs` 的 `ports` 临时增加下面这一行。缩进和已有的 21120 那行一致，原来的回环绑定保留。

```yaml
      - "${NAS_IP:?}:21120:21120"
```

在 NAS 项目目录执行 `docker compose up -d hbbs` 应用端口变更。然后从家里电脑打开 `http://192.0.2.10:21120/console/register`，记得替换 IP。这个临时入口是明文 HTTP，只在自己信任的隔离网络使用。配置完成后去掉新增的这一行，再执行同一条命令收回入口。我的实机用的是 ZeroTier 地址。

![隔离环境的 VantDesk 注册页，填写用户名、密码和验证码，示例已遮住验证码](/assets/images/posts/rustdesk-lucky/signup.png)

登录管理员后，进入「服务器配置 → 基本配置」。关掉「允许开放注册」，打开「必须登录」。重新进入页面，检查两项状态。后续普通账号由管理员创建。

![基本配置里允许开放注册已关闭，必须登录已开启](/assets/images/posts/rustdesk-lucky/auth.png)

## 给日常使用的账号分配电脑

在「用户管理 → 用户列表」点「新建用户」。单独建一个日常账号，管理员留给改配置时用。下面以家里有一台客厅电脑，想让小林从外面控制它为例。

![用户列表中的新建用户表单，只有用户名和密码两项](/assets/images/posts/rustdesk-lucky/newuser.png)

先在「设备管理 → 设备分组」新建一个叫「客厅电脑」的组。等两台客户端接入后，在「设备列表」按 ID 找到被控的那一台，勾选后用「移至」选中目标组，再点「移动」。没看到设备时，先完成下一节的客户端注册，再回来分组。

![设备分组页面上方是严格模式开关，下方可以新建设备组](/assets/images/posts/rustdesk-lucky/groups.png)

如果两台设备都属于自己，先核对设备归属。要分享给另一个账号，到「用户管理 → 权限管理」选授权对象和设备组。只想让小林操作桌面，先只勾「远程控制」，点「调整权限」。文件传输和终端权限需要时再开。

![授权填写示例，只给用户小林分配客厅电脑组的远程控制权限](/assets/images/posts/rustdesk-lucky/grant.svg)

回到「设备分组」检查严格模式。按这个版本的界面说明，开启后只允许归属人、管理员和被授权者连接。保留管理员入口，确认分组、授权无误再开放公网。验收时记得换普通账号，管理员自己连得上不能说明其他人配对了权限。

## 先让两台电脑在家里接入

从官方发布页选择对应平台。Mac 上的 Apple 芯片对应 aarch64，Intel 对应 x86_64。Windows 选适合系统架构的版本。两端都打开「设置 → 网络」，按提示解锁，关闭「使用 WebSocket」。第一次测试的目的是确认注册，先填内网地址。

| 客户端字段 | 在家测试时填写 |
| --- | --- |
| ID 服务器 | `192.0.2.10:21116` |
| 中继服务器 | `192.0.2.10:21117` |
| Key | 刚才复制的公钥，保持完整的一行 |
| API 服务器 | 等下一节 HTTPS 配好再填，已有其他服务配置时先备份 |

先看两端能不能取得 ID、显示就绪，再到控制台核对注册终端。已经开启必须登录时，先别尝试跳过登录发起远控。想在纯局域网里完成账号登录，需要让两端都能解析并访问下面的 HTTPS 域名，可以用内网 DNS 把域名指向 NAS，并使用对应的受信任证书。

## 把服务接到自己的域名

### 先准备解析和证书

在域名服务商的 DNS 控制台选自己的域名，新增主机记录 `rd`，类型选 A，值填家里的公网 IPv4。原生 ID 和中继需要直接到家里的网络，采用只做 DNS 解析的记录。如果公网地址会变，在 Lucky 的「动态域名」里添加对应服务商、选中该记录，确认更新后解析值和当前公网地址相符。DNS 令牌只授权必要的记录或区域。

用 `nslookup rd.example.com` 对照返回地址。如果家里连不上而手机热点能连，检查路由器是否支持 NAT 回环。也可以在内网 DNS 里让同一域名返回 NAS 局域网地址。

在 Lucky 的「SSL/TLS 证书」中导入覆盖该域名的证书和私钥，或者按服务商提示用 DNS 验证申请证书。新建 HTTPS 主规则时选好证书，监听端口按自己的网络填写。我用了 99，下面的 API 地址也跟着写 `:99`。如果用标准 443，HTTPS 地址可以省略端口。用到后台子域名时要确认它也在证书覆盖范围内。

### Lucky 只给登录 API 做 HTTPS 反代

打开「Web 服务」，选择刚才的 HTTPS 主规则，点「添加子规则」。服务类型选反向代理。前端只填域名，后端类型选 HTTP，后端地址填 NAS 回环地址和端口。

![Lucky 子规则填写示意，rd.example.com 代理到本机 HTTP 21114](/assets/images/posts/rustdesk-lucky/proxy.svg)

回到 VantDesk 的「服务器配置 → 基本配置」，公网地址填 `rd.example.com`，API 地址覆盖填 `https://rd.example.com:99`。否则控制台给出的客户端示例可能仍指向默认的 21114。

这套写法有两个前提。Lucky 必须能访问 NAS 的回环地址，Docker 也得把端口发布到回环地址。Lucky 自己如果运行在独立桥接容器里，它看到的 `127.0.0.1` 就是它自己。先解决容器和后端之间的连通问题，别用关闭 TLS 校验来处理 502。

我的实机还配了单独的后台域名，后端是 `127.0.0.1:21120`。日常只需要客户端登录的话，保留管理隧道即可。确实要对外提供管理页面时，另做访问限制并启用多因素认证，切勿在路由器直接转发 21120。

### IPv4 用路由器做映射

公网入口准备好后，把项目目录里 `.env` 的 `RD_HOST` 改为 `rd.example.com`，不带协议和端口。不要改 `NAS_IP`，也不要重生成密码。下面两条命令让注册服务重新读取中继地址。已有连接时先安排短暂维护。

```bash
docker compose config -q
docker compose up -d hbbs
```

以小米路由器为例，打开「高级设置 → 端口转发 → 添加规则」。外部端口和内部端口填同一个数，内部 IP 填 NAS 的固定地址。对照下表逐条添加，已有的 HTTPS 映射不重复建。

| 协议 | 端口 | 用途 |
| --- | --- | --- |
| TCP | 21115 | NAT 类型检测 |
| TCP 和 UDP | 21116 | ID 服务、设备注册和打洞 |
| TCP | 21117 | 无法直连时中继 |
| TCP | 99 | Lucky 的 HTTPS 入口，按实际端口改 |

![路由器端口映射填写示例，21116 要同时转发 TCP 和 UDP](/assets/images/posts/rustdesk-lucky/router.svg)

这一步我差点重复配置。小米路由器的转发表明明是空的，阿里云上的机器却能从外网收到 RustDesk 的 UDP 响应。往下翻才看到 DMZ 已经指向 NAS。我保留了原有设置，没有在这台路由器上重复建表。新装时建议只开上面需要的端口，照抄 DMZ 可能把其他服务一起暴露出去。

从接入手机热点的电脑运行下面这条命令，应该能看到 JSON。证书报错时检查域名、证书链和实际监听端口。能返回 JSON 说明 API 可用，设备注册还得单独验。

```bash
curl -fsS https://rd.example.com:99/api/login-options
```

### 可选的 IPv6 转发

先用 IPv4 跑通再加 IPv6。我的 Docker 只给原生服务发布了 IPv4 地址，所以在 Lucky 的「端口转发」里点「添加转发规则」，由它接收 IPv6 流量，再送到本机的局域网 IPv4。如果你的服务已经直接监听 IPv6，先验证已有入口，避免端口冲突。

![Lucky 转发规则的运行状态截图，两个目标地址均已遮挡](/assets/images/posts/rustdesk-lucky/lucky.png)

第一条只选 `tcp6`，监听地址留空，监听端口和目标端口都填 `21115-21117`。第二条只选 `udp6`，两处端口都填 `21116`。两条的目标地址都用 NAS 局域网 IPv4。

![两条 IPv6 转发规则的字段示例，目标地址要替换成自己的 NAS 地址](/assets/images/posts/rustdesk-lucky/forward.svg)

在 NAS 上执行下面的命令，应该能看到 IPv6 的三个 TCP 监听和一个 UDP 监听。检查路由器和 NAS 的 IPv6 防火墙，按需允许这些入站规则和 HTTPS 入口。不要关闭整个防火墙。

```bash
ss -lntu | grep -E ':2111[567] '
```

确认入站可用后，给 `rd` 增加 AAAA 记录，指向 **NAS 的公网 IPv6**，不要填路由器的 WAN IPv6。地址前缀会变时还要配置动态更新。再从另一张带 IPv6 的网络测试。Lucky 转发可能改变服务端看到的来源地址，注册成功也不能证明打洞一定能成功。

## 在外面连接家里那台电脑

这次把两台客户端的服务器设置都换成域名，Key 仍用第一次生成的公钥。ID 和中继填主机名加端口，只有 API 那一栏带 `https://`。保存后登录前面建好的日常账号。

![客户端填写示例，ID 和中继分别用 21116 和 21117，API 用 HTTPS 99，关闭 WebSocket](/assets/images/posts/rustdesk-lucky/client.svg)

- **Mac** 作为被控端时，按 RustDesk 的权限提示，到系统设置的「隐私与安全性」里允许屏幕录制和辅助功能。前者影响能不能看到桌面，后者影响能不能操作。系统要求重启应用时照做。详见 [macOS 客户端说明](https://rustdesk.com/docs/en/client/mac/)。
- **Windows** 先确认被控端的 RustDesk 正在运行。第一次测试让人在电脑旁手动同意，确认能连接后再考虑安装服务和无人值守密码。系统登录画面、重启后接入要另外测试。
- **Android** 用手机发起连接时也要填写自己的服务器。让手机接受控制还涉及屏幕共享和输入权限，参考 [Android 客户端说明](https://rustdesk.com/docs/en/client/android/)。
- **iPhone 和 iPad** 在这篇教程里只作为发起连接的一端。不要把能从手机连电脑理解成能反过来操作整台 iPhone。

我实测的是 Mac。其他平台是操作提示，这次没有逐台验收。

### 用两台设备做最后检查

让家里的电脑保持唤醒，另一台连手机热点。通过这条远程连接管理 NAS 的读者，先准备好备用入口，别在远端把自己断开。确认有本地操作条件后，再暂时退出两端的虚拟组网，避免把内网通路当成公网测试结果。

1. **先找设备。** 核对两端都显示就绪。登录后检查设备归属，回到「设备列表」完成分组。Mac 输入家里电脑的设备 ID，发起连接。

2. **再看桌面。** 由家里的人同意，或者输入被控端设置的访问密码。打开一个空白文本窗口，输入几个字。能看到、能打字、能断开再连，才完成一次可用的远控。

3. **单独验中继。** 查看连接信息，记录这次是直连还是中继。再用客户端的强制中继选项重连。只有明确显示中继且能操作，才算验证了 21117。测完恢复原选项。

4. **验证权限。** 用没有设备归属和授权的普通测试账号重复连接，应当被拒绝。再换回授权账号验证。只用管理员测试，无法判断普通用户能做什么。

![实测边界，容器启动和 Mac 注册已确认，双机直连与中继仍需单独验证](/assets/images/posts/rustdesk-lucky/result.svg)

我从阿里云测通了公网 IPv4 的三个 TCP 端口，UDP 21116 也返回了 RustDesk 的 NAT 测试响应。家里的 Mac 分别走 IPv4 和 IPv6 都收到了应答。切回域名后，本机日志里出现了下面两行，公钥确认状态也变成了 `true`。日志只替换了域名，省略时间和源码位置。

```text
start udp: rd.example.com:21116
Latency of rd.example.com:21116: 29.393ms
```

29 毫秒是当时的注册响应时间。异地 IPv6、两台电脑实际直连和强制中继、权限拒绝这几项，我还没完成实测。

## 卡住时，按现象回到对应步骤

| 现象 | 先查哪里 |
| --- | --- |
| Compose 提示变量为空 | 在项目目录执行 `ls -la`，确认文件叫 `.env`，三个变量都已填写 |
| 镜像拉不下来 | 分清域名解析、连接超时和仓库权限错误，核对镜像名和版本，稍后再执行 `docker compose pull` |
| hbbs 反复重启，报 `0700` | 检查私钥文件权限。我的共享目录给新文件加了执行位，改用命名卷后私钥为 `0600` |
| 反代返回 502 | 在 NAS 上先请求本机 21114，确认 Lucky 和 Docker 都能访问该地址 |
| 后台能进但客户端无法登录 | 检查 API 栏是否带 HTTPS 和正确端口，别填管理后台域名 |
| 客户端一直在接入 | 核对公钥、UDP 21116、WebSocket 开关和域名的 A、AAAA 记录 |
| 账号能登录却无法控制 | 检查设备归属、组授权、被控端同意方式和系统权限 |
| 直连成功，强制中继失败 | 核对 hbbr、TCP 21117 和 `RD_HOST`，检查两端是否用了同一套服务器 |

### 那次误导我的 101

我给 Lucky 加了两条路径，`/ws/id` 转到 21118，`/ws/relay` 转到 21119。用工具测，两条都能握手。可 Mac 上的状态一直没变。

在 Mac 终端里，我用下面的命令看后台进程实际连到了哪里。自己的日志里可能有设备 ID 和地址，分享前先打码。

```bash
cd ~/Library/Logs/RustDesk/server
grep -E 'start tcp|start udp|RegisterPkResponse|Latency of' \
  RustDesk_rCURRENT.log | tail -12
```

第一条线索是 `wss://rd.example.com/ws/id`。仔细看，域名后面少了 `:99`。我在客户端填过 API 的 HTTPS 端口，可 WebSocket 仍然去了默认的 443，收到 302 跳转。

我通过客户端的 `websocket-port` 配置项指定 99 后，地址对了。接下来的两行日志才解释了为什么还连不上。

```text
Client handshake done.
unknown RegisterPkResponse
```

![默认端口返回 302，改到 99 后握手成功但注册失败，最后换用 UDP 注册成功](/assets/images/posts/rustdesk-lucky/diagnosis.svg)

我去翻了 [VantDesk v1.0.11 的注册处理代码](https://github.com/wirh/vantdesk/blob/v1.0.11/src/rendezvous_server.rs#L967-L977)。这个版本在 WebSocket 走到的分支里，收到设备公钥注册请求就返回 `NOT_SUPPORT`。[RustDesk 1.5.5 的响应处理](https://github.com/rustdesk/rustdesk/blob/1.5.5/src/rendezvous_mediator.rs#L551-L581) 把它记成了上面那条错误。

所以，这套版本组合即使拿到了 101，设备也可能注册不上。要复现最后能用的配置，跳过那两条 WebSocket 规则就行。

## 更新之前，把能恢复服务的东西留下

以后迁移到另一台 NAS，最怕的情况是账号都还在，客户端却不认新公钥。项目文件、数据库、密钥卷三部分都要留。先在 NAS 项目目录执行下面的命令。备份放在只有自己能访问的目录，别放到网站或公共共享目录里。

```bash
umask 077
backup=$(mktemp -d "$HOME/vantdesk-backup.XXXXXX")
echo "$backup"
cp .env "$backup/"
docker compose exec -T db pg_dump -U vantdesk -Fc vantdesk > "$backup/db.dump"
docker compose exec -T db pg_restore -l < "$backup/db.dump"
docker compose cp hbbs:/root/. - > "$backup/state.tar"
tar -tf "$backup/state.tar" | grep id_ed25519
```

再把实际使用的 Compose 文件和覆盖文件一并复制到刚才打印的目录里。确认归档中有 `id_ed25519` 和 `id_ed25519.pub`，给备份加密并另存一份。需要时间点一致的备份时，先安排维护窗口，暂停业务写入。上面的在线备份没有把数据库和文件卷锁在同一时刻。

升级时先看目标版本的迁移说明，记下旧镜像标签。把 hbbs、hbbr 版本一起改好，再执行 `docker compose pull` 和 `docker compose up -d`。复查容器状态、公钥、登录和设备注册。不要把 `docker compose down -v` 当作重启命令，它会移除项目数据卷。

恢复演练要在独立目录、独立项目名、全新卷和隔离端口下做。先用原版本只启动数据库，将备份恢复到**空库**。例如在新项目的目录里，先把 `backup` 指向实际备份路径，再执行下面两行。等数据库健康后再执行第二行。

```bash
docker compose up -d db
docker compose exec -T db pg_restore --exit-on-error \
  -U vantdesk -d vantdesk < "$backup/db.dump"
```

在启动 hbbs 前先创建停止状态的容器，再把自己备份的文件还原到挂载点。这一步只对新建的空卷操作。

```bash
docker compose create hbbs
docker compose cp - hbbs:/root/ < "$backup/state.tar"
docker compose up -d hbbs
docker compose cp hbbs:/root/id_ed25519.pub ./restored.pub
cmp ./id_ed25519.pub ./restored.pub
```

最后一行需要事先把原公钥副本带到演练目录。没有输出且退出码为 0，说明新旧公钥相同。再启动 hbbr，检查账号、分组和设备。遇到版本不兼容，保留现场，用原镜像和升级前的备份另起环境恢复，别让旧版本直接读已经迁移过的生产库。

写完这篇，我在 Apple 芯片的 Mac 上又演练了一次。用的是下载包里的配置，测试时把 NAS 地址换成回环地址，服务端容器指定为 `linux/amd64`。从空卷启动、复制公钥、查看注册页、重启比对公钥，这几步都走通了。

我把数据库备份和密钥归档恢复到了另一个空项目。测试库里能查到 28 张表，恢复后的公钥和原件逐字节相同，登录接口也重新返回了 JSON。对我来说，这比看到三个绿色的「运行中」更踏实。下次换 NAS 时，至少知道该把哪些东西一起带走了。
