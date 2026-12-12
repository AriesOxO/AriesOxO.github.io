---
---
window.TEXT_SEARCH_DATA = {
  {%- for collection in site.collections -%}
    {%- unless forloop.first -%},{%- endunless -%}
    {{ collection.label | jsonify }}: [
      {%- assign documents = collection.docs | reverse -%}
      {%- for article in documents -%}
        {%- unless forloop.first -%},{%- endunless -%}
        {
          "title": {{ article.title | jsonify }},
          "tags": {{ article.tags | join: " " | jsonify }},
          "excerpt": {{ article.description | default: article.content | strip_html | strip_newlines | strip | truncate: 150, "" | jsonify }},
          "url": {{ article.url | relative_url | jsonify }}
        }
      {%- endfor -%}
    ]
  {%- endfor -%}
};
