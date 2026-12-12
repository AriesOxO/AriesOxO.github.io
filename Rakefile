require 'rake'

desc 'Create an article with the blog templates'
task :post do
  sh 'node', 'scripts/content.js', 'post', ENV.fetch('title')
end
