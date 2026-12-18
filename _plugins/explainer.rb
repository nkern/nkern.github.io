# frozen_string_literal: true

# Explainer posts: long, figure-heavy posts written in Pandoc Markdown and
# rendered as Distill-style pages.
#
# A post with `layout: explainer` in its front matter is rendered by Pandoc,
# with the filter and page template in explainers-src/_pandoc, instead of by
# kramdown and the post layout. It is still a post: the blog list, tags and
# archives show it as usual. It is published at /posts/<slug>/ unless its front
# matter sets a permalink. Explainer posts live in _posts/explainers/, which
# Prettier skips (it would break their Pandoc syntax).
#
# Figures, widgets and data go in a folder next to the post, named like the
# post (_posts/explainers/2026-12-17-my-slug/) or after its slug
# (_posts/explainers/my-slug/). Its files are copied next to the page, except
# names that start with "_" or ".".
#
# Needs Pandoc 3.0 or newer on the PATH. Without it, a production build fails
# and any other build shows a placeholder page. See explainers-src/README.md.

require "cgi"
require "open3"

module Explainer
  LAYOUT = "explainer"

  module_function

  def explainer?(doc)
    doc.is_a?(Jekyll::Document) && doc.data["explainer"] == true
  end

  # The post's folder of figures and widgets, if it has one.
  def asset_dir(doc)
    posts = File.dirname(doc.path)
    [File.basename(doc.path, ".*"), doc.data["slug"]].compact
      .map { |name| File.join(posts, name) }
      .find { |dir| File.directory?(dir) }
  end

  # The folder the page's URL points into: /posts/<slug>/.
  def url_dir(doc)
    doc.url.end_with?("/") ? doc.url : "#{File.dirname(doc.url)}/"
  end

  # A file of the post's folder, published next to the page.
  class Asset < Jekyll::StaticFile
    def initialize(site, path, url)
      relative = path.delete_prefix("#{site.source}/")
      super(site, site.source, File.dirname(relative), File.basename(relative))
      @explainer_url = url
    end

    def url
      @explainer_url
    end

    def destination(dest)
      @site.in_dest_dir(dest, Jekyll::URL.unescape_path(url))
    end
  end

  def add_assets(site, doc)
    dir = asset_dir(doc)
    return unless dir

    Dir.glob(File.join(dir, "**", "*")).sort.each do |path|
      next unless File.file?(path)

      relative = path.delete_prefix("#{dir}/")
      next if relative.split("/").any? { |part| part.start_with?("_", ".") }

      site.static_files << Asset.new(site, path, url_dir(doc) + relative)
    end
  end

  # jekyll-minifier would squash the whitespace in code blocks and maths.
  def skip_minifier(site, doc)
    page = doc.url.end_with?("/") ? "#{doc.url}index.html" : doc.url
    config = (site.config["jekyll-minifier"] ||= {})
    excluded = (config["exclude"] = Array(config["exclude"]))
    path = page.delete_prefix("/")
    excluded << path unless excluded.include?(path)
  end

  # "Other recent posts" for the end of the page: the five latest other posts,
  # as on the post layout (_layouts/post.liquid).
  def recent_posts_html(site, doc)
    baseurl = site.config["baseurl"].to_s.chomp("/")
    posts = site.posts.docs.reverse.reject { |post| post.url == doc.url }.first(5)
    return "" if posts.empty?

    items = posts.map do |post|
      redirect = post.data["redirect"].to_s
      href = if redirect.empty? then baseurl + post.url
             elsif redirect.include?("://") then redirect
             else baseurl + redirect
             end
      "<li><a href=\"#{CGI.escapeHTML(href)}\">#{CGI.escapeHTML(post.data["title"].to_s)}</a></li>"
    end
    "<h3 id=\"other-recent-posts\" class=\"recent-posts-title\"><a href=\"#{baseurl}/posts/\">" \
      "Other recent <span class=\"recent-posts-accent\">posts</span></a></h3>\n" \
      "<ul class=\"recent-posts\">#{items.join}</ul>"
  end

  # The analytics scripts the rest of the site puts in its <head> (the
  # al_analytics plugin, configured under `analytics:` in _config.yml), so
  # explainers are counted too. Empty when no service is set up.
  def analytics_html(site)
    return "" unless Liquid::Template.tags["al_analytics_scripts"]

    Liquid::Template.parse("{% al_analytics_scripts %}").render!({}, :registers => { :site => site }).strip
  rescue StandardError => e
    Jekyll.logger.warn("Explainer:", "analytics scripts left out: #{e.message}")
    ""
  end

  def render(site, doc)
    pandoc_dir = File.join(site.source, "explainers-src", "_pandoc")
    baseurl = site.config["baseurl"].to_s.chomp("/")
    site_url = site.config["url"].to_s.chomp("/") + baseurl
    command = [
      "pandoc", doc.path,
      "--from", "markdown",
      "--to", "html5",
      "--wrap", "none",
      "--lua-filter", File.join(pandoc_dir, "explainer.lua"),
      "--template", File.join(pandoc_dir, "explainer.html"),
      "--metadata", "date=#{doc.date.strftime("%Y-%m-%d")}",
      "--metadata", "url=#{site_url}#{doc.url}",
      "--metadata", "source=#{doc.relative_path}",
      "--variable", "asset-base=#{baseurl}/assets/explainers/",
      "--variable", "posts-url=#{baseurl}/posts/",
      "--metadata", "tag-base=#{baseurl}/posts/tag/",
      "--variable", "recent-posts=#{recent_posts_html(site, doc)}",
    ]
    analytics = analytics_html(site)
    command += ["--variable", "analytics=#{analytics}"] unless analytics.empty?
    html, log, status = Open3.capture3(*command, :chdir => asset_dir(doc) || File.dirname(doc.path))
    log.each_line { |line| Jekyll.logger.warn("Explainer:", "#{doc.relative_path}: #{line.strip}") unless line.strip.empty? }
    raise Jekyll::Errors::FatalException, "Explainer: Pandoc failed on #{doc.relative_path}" unless status.success?

    html
  rescue Errno::ENOENT
    message = "Pandoc not found: #{doc.relative_path} is an explainer post, which needs Pandoc 3.0 or newer " \
              "(https://pandoc.org/installing.html)"
    raise Jekyll::Errors::FatalException, message if Jekyll.env == "production"

    Jekyll.logger.warn("Explainer:", "#{message}. Showing a placeholder.")
    title = CGI.escapeHTML(doc.data["title"].to_s)
    "<!doctype html><meta charset=\"utf-8\"><title>#{title}</title><h1>#{title}</h1>" \
      "<p>This explainer needs Pandoc to build: see explainers-src/README.md.</p>"
  end
end

# Mark explainer posts as soon as the site is read: no layout and no Liquid
# (TeX is full of braces), their own URL, their files, and no minifying.
Jekyll::Hooks.register :site, :post_read do |site|
  site.posts.docs.each do |doc|
    next unless doc.data["layout"] == Explainer::LAYOUT

    doc.data["explainer"] = true
    doc.data["layout"] = "none"
    doc.data["render_with_liquid"] = false
    doc.data["permalink"] ||= "/posts/#{doc.data["slug"]}/"
    doc.instance_variable_set(:@url, nil)
    Explainer.add_assets(site, doc)
    Explainer.skip_minifier(site, doc)
  end
end

# Render with Pandoc instead of kramdown.
Jekyll::Hooks.register :posts, :pre_render do |doc|
  next unless Explainer.explainer?(doc)

  doc.instance_variable_set(:@explainer_html, Explainer.render(doc.site, doc))
  doc.content = ""
end

# The article's text, for the feed and for reading times on the blog list.
Jekyll::Hooks.register :posts, :post_convert do |doc|
  next unless Explainer.explainer?(doc)

  html = doc.instance_variable_get(:@explainer_html).to_s
  doc.content = html[%r{<d-article>(.*)</d-article>}m, 1] || html
end

# The whole page, as Pandoc wrote it. A :documents hook at low priority runs
# after every other plugin's, so jekyll-link-attributes and jemoji, which
# re-serialise the HTML, do not touch it.
Jekyll::Hooks.register :documents, :post_render, :priority => :low do |doc|
  next unless Explainer.explainer?(doc)

  doc.output = doc.instance_variable_get(:@explainer_html).to_s
end
