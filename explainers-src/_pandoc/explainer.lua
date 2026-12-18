--[[
explainer.lua: Pandoc Markdown -> the markup of the explainer page template
(explainers-src/_template, a fork of the Parallax article template, itself a
fork of Distill).

Copyright 2026 Nicholas Kern. Licensed under the Apache License, Version 2.0.

Run by Jekyll (_plugins/explainer.rb) for posts with `layout: explainer`,
from the post's folder of figures, with explainer.html as the page
template. Needs Pandoc 3.0 or newer (for the Figure element). The Markdown
conventions are Quarto's, so sources stay portable:

  [@a; @b]            <d-cite key="a,b">
  @a                  "Smith et al." + <d-cite key="a">, names from the .bib
  [-@a]               <d-cite key="a"> (no names)
  [^1] notes          <d-footnote>
  $x$, $$x$$          <d-math>, <d-math block>
  $$x$$ {#eq-x}       numbered equation (KaTeX \tag); @eq-x -> "Eq. (n)"
  ![cap](f.png){#fig-x .l-page}      numbered <figure>; @fig-x -> "Figure n"
  ::: {#fig-x .widget src="widgets/x.js" fallback="figures/x.png"}
  caption
  :::                 a figure holding an interactive widget
  ::: aside           <aside> (margin note)
  ::: {.l-page}       a div with that layout class (l-body-outset, l-page, l-screen...)
  ::: acknowledgements    moved to the end matter, under "Acknowledgements"
  ## Heading {#sec-x}     numbered section; @sec-x -> "Section n"
  backdrop: widgets/x.js  (front matter) a script that draws behind the title
  ## Heading {.unnumbered}  / {.appendix}
  ```python               <d-code block language="python">

Problems (a citation key missing from the .bib, a reference to nothing, a
widget without a fallback image) are reported on stderr as
"[explainer] warning: ...", which Jekyll prints.
]]

local stringify = pandoc.utils.stringify

local function warn(message)
  io.stderr:write('[explainer] warning: ' .. message .. '\n')
end

local function escape_html(s)
  return (s:gsub('&', '&amp;'):gsub('<', '&lt;'):gsub('>', '&gt;'):gsub('"', '&quot;'))
end

local function read_file(path)
  local f = io.open(path, 'r')
  if not f then return nil end
  local text = f:read('a')
  f:close()
  return text
end

local function exists(path)
  local f = io.open(path, 'r')
  if f then f:close() return true end
  return false
end

local WRITER_OPTIONS = pandoc.WriterOptions({ wrap_text = 'none' })

local function blocks_html(blocks)
  return pandoc.write(pandoc.Pandoc(blocks), 'html', WRITER_OPTIONS):gsub('%s+$', '')
end

local function inlines_html(inlines)
  return blocks_html({ pandoc.Plain(inlines) })
end

-- The HTML of a caption or note: a single paragraph loses its <p>.
local function compact_html(blocks)
  if #blocks == 1 and (blocks[1].t == 'Para' or blocks[1].t == 'Plain') then
    return inlines_html(blocks[1].content)
  end
  return blocks_html(blocks)
end

-- Plain text from HTML, for alt text: tags dropped, so maths keeps its TeX.
local function html_text(html)
  local text = html:gsub('<[^>]*>', ''):gsub('%s+', ' ')
  text = text:gsub('&nbsp;', ' '):gsub('&lt;', '<'):gsub('&gt;', '>'):gsub('&quot;', '"'):gsub('&#39;', "'"):gsub('&amp;', '&')
  return (text:gsub('^%s+', ''):gsub('%s+$', ''))
end

local function attr_html(id, classes, extra)
  local parts = {}
  if id and id ~= '' then parts[#parts + 1] = 'id="' .. escape_html(id) .. '"' end
  if classes and #classes > 0 then
    parts[#parts + 1] = 'class="' .. escape_html(table.concat(classes, ' ')) .. '"'
  end
  for _, a in ipairs(extra or {}) do parts[#parts + 1] = a end
  if #parts == 0 then return '' end
  return ' ' .. table.concat(parts, ' ')
end

-- Width classes of the template's layout grid.
local LAYOUTS = {
  ['l-body'] = true, ['l-body-outset'] = true, ['l-page'] = true, ['l-page-outset'] = true,
  ['l-middle'] = true, ['l-middle-outset'] = true, ['l-screen'] = true, ['l-screen-inset'] = true,
  ['l-gutter'] = true, ['side'] = true,
}

---------------------------------------------------------------------------
-- BibTeX: just enough to name the authors of a narrative citation (@key).
---------------------------------------------------------------------------

local ACCENTS = {
  ['"'] = { a = 'ä', e = 'ë', i = 'ï', o = 'ö', u = 'ü', y = 'ÿ', A = 'Ä', E = 'Ë', I = 'Ï', O = 'Ö', U = 'Ü' },
  ["'"] = { a = 'á', e = 'é', i = 'í', o = 'ó', u = 'ú', y = 'ý', c = 'ć', n = 'ń', s = 'ś', z = 'ź',
            A = 'Á', E = 'É', I = 'Í', O = 'Ó', U = 'Ú', C = 'Ć', S = 'Ś', Z = 'Ź' },
  ['`'] = { a = 'à', e = 'è', i = 'ì', o = 'ò', u = 'ù', A = 'À', E = 'È' },
  ['^'] = { a = 'â', e = 'ê', i = 'î', o = 'ô', u = 'û' },
  ['~'] = { a = 'ã', n = 'ñ', o = 'õ', N = 'Ñ' },
  c = { c = 'ç', C = 'Ç', s = 'ş' },
  v = { c = 'č', e = 'ě', n = 'ň', r = 'ř', s = 'š', z = 'ž', C = 'Č', R = 'Ř', S = 'Š', Z = 'Ž' },
  u = { a = 'ă', g = 'ğ' },
  H = { o = 'ő', u = 'ű' },
}
local LETTERS = { o = 'ø', O = 'Ø', l = 'ł', L = 'Ł', ss = 'ß', ae = 'æ', AE = 'Æ', aa = 'å', AA = 'Å', i = 'ı' }

local function plain_tex(s)
  -- \"{o}, {\"o}, \"o, \c{c}, \v s ...
  s = s:gsub('\\([%"\'`%^~])%s*{?(%a)}?', function(acc, letter)
    return (ACCENTS[acc] and ACCENTS[acc][letter]) or letter
  end)
  s = s:gsub('\\([cvuH])%s*{(%a)}', function(acc, letter)
    return (ACCENTS[acc] and ACCENTS[acc][letter]) or letter
  end)
  s = s:gsub('\\([cvuH])%s+(%a)', function(acc, letter)
    return (ACCENTS[acc] and ACCENTS[acc][letter]) or letter
  end)
  s = s:gsub('\\(%a+)%f[^%a]', function(name)
    return LETTERS[name] or ''
  end)
  s = s:gsub('[{}]', ''):gsub('~', ' '):gsub('%s+', ' ')
  return (s:gsub('^%s+', ''):gsub('%s+$', ''))
end

-- The value starting at position pos (a "{...}" group, a "..." string or a
-- bare word), and the position after it.
local function bib_value(text, pos)
  local c = text:sub(pos, pos)
  if c == '{' then
    local depth, j = 0, pos
    while j <= #text do
      local ch = text:sub(j, j)
      if ch == '{' then depth = depth + 1
      elseif ch == '}' then
        depth = depth - 1
        if depth == 0 then break end
      end
      j = j + 1
    end
    return text:sub(pos + 1, j - 1), j + 1
  elseif c == '"' then
    local depth, j = 0, pos + 1
    while j <= #text do
      local ch = text:sub(j, j)
      if ch == '{' then depth = depth + 1
      elseif ch == '}' then depth = depth - 1
      elseif ch == '"' and depth == 0 then break end
      j = j + 1
    end
    return text:sub(pos + 1, j - 1), j + 1
  end
  local word = text:match('^[^,}%s]+', pos) or ''
  return word, pos + #word
end

local function parse_bib(text)
  local entries = {}
  local pos = 1
  while true do
    local s, e, kind, key = text:find('@(%a+)%s*{%s*([^,%s]+)%s*,', pos)
    if not s then break end
    -- the entry runs to the brace that closes the one after @kind
    local open = text:find('{', s, true)
    local depth, j = 0, open
    while j <= #text do
      local ch = text:sub(j, j)
      if ch == '{' then depth = depth + 1
      elseif ch == '}' then
        depth = depth - 1
        if depth == 0 then break end
      end
      j = j + 1
    end
    local body = text:sub(e + 1, j - 1)
    local fields, p = {}, 1
    while true do
      local fs, fe, name = body:find('^[%s,]*([%w_%-:]+)%s*=%s*', p)
      if not fs then break end
      local value
      value, p = bib_value(body, fe + 1)
      fields[name:lower()] = value
    end
    local k = kind:lower()
    if k ~= 'comment' and k ~= 'string' and k ~= 'preamble' then
      entries[key] = { kind = k, fields = fields, source = text:sub(s, j) }
    end
    pos = j + 1
  end
  return entries
end

-- The names in a BibTeX author field ("A and B and others"), split on the
-- "and"s outside braces.
local function split_names(field)
  local names, depth, start = {}, 0, 1
  local s = field:gsub('%s+', ' ')
  local i = 1
  while i <= #s do
    local ch = s:sub(i, i)
    if ch == '{' then depth = depth + 1
    elseif ch == '}' then depth = depth - 1
    elseif depth == 0 and s:sub(i, i + 4) == ' and ' then
      names[#names + 1] = s:sub(start, i - 1)
      start = i + 5
      i = i + 4
    end
    i = i + 1
  end
  names[#names + 1] = s:sub(start)
  for k, name in ipairs(names) do names[k] = name:gsub('^%s+', ''):gsub('%s+$', '') end
  return names
end

-- "Kern, Nicholas S. and {HERA Collaboration} and others" -> surnames
local function surnames(field)
  local names = split_names(field)
  local out = {}
  for _, name in ipairs(names) do
    if name == 'others' then
      out.others = true
    elseif name ~= '' then
      local surname
      -- a comma outside braces: "Last, First"
      local d, comma = 0, nil
      for k = 1, #name do
        local c = name:sub(k, k)
        if c == '{' then d = d + 1 elseif c == '}' then d = d - 1
        elseif c == ',' and d == 0 then comma = k break end
      end
      if comma then
        surname = name:sub(1, comma - 1)
      elseif name:match('^{.*}$') then
        surname = name -- "{HERA Collaboration}"
      else
        -- "First Last": the last word outside braces
        surname = name:match('({[^}]*})%s*$') or name:match('(%S+)$')
      end
      out[#out + 1] = plain_tex(surname)
    end
  end
  return out
end

local function narrative_names(entry)
  local field = entry.fields.author or entry.fields.editor
  if not field then return nil end
  local names = surnames(field)
  if #names == 0 then return nil end
  if #names == 1 and not names.others then return names[1] end
  if #names == 2 and not names.others then return names[1] .. ' and ' .. names[2] end
  return names[1] .. ' et al.'
end

-- ADS writes journals as AAS macros (journal = {\\apj}); the page shows them as written.
local JOURNALS = {
  aj = 'AJ', actaa = 'Acta Astron.', araa = 'ARA&A', apj = 'ApJ', apjl = 'ApJL', apjs = 'ApJS',
  ao = 'Appl. Opt.', apss = 'Ap&SS', aap = 'A&A', aapr = 'A&A Rv', aaps = 'A&AS', azh = 'AZh',
  baas = 'BAAS', jcap = 'JCAP', jrasc = 'JRASC', memras = 'MmRAS', mnras = 'MNRAS', na = 'New A',
  nar = 'New A Rev.', pra = 'Phys. Rev. A', prb = 'Phys. Rev. B', prc = 'Phys. Rev. C',
  prd = 'Phys. Rev. D', pre = 'Phys. Rev. E', prl = 'Phys. Rev. Lett.', pasa = 'PASA',
  pasp = 'PASP', pasj = 'PASJ', qjras = 'QJRAS', skytel = 'S&T', solphys = 'Sol. Phys.',
  sovast = 'Soviet Ast.', ssr = 'Space Sci. Rev.', nat = 'Nature', iaucirc = 'IAU Circ.',
  aplett = 'Astrophys. Lett.', physrep = 'Phys. Rep.', physscr = 'Phys. Scr.', procspie = 'Proc. SPIE',
}

-- Reference lists show at most MAX_AUTHORS authors; longer lists become the
-- first SHOWN_AUTHORS and "et al.".
local MAX_AUTHORS, SHOWN_AUTHORS = 10, 3

-- An author field as it goes into the page: long lists cut short, and the words
-- of a group name such as {HERA Collaboration} joined by no-break spaces, which
-- the template's name parser does not split ("Collaboration, H.").
local function page_authors(field)
  local out = {}
  for _, name in ipairs(split_names(field)) do
    if name:match('^{[^{}]*}$') then name = name:gsub(' ', '\u{a0}') end
    out[#out + 1] = name
  end
  if #out > MAX_AUTHORS then
    out = { table.unpack(out, 1, SHOWN_AUTHORS) }
    out[#out + 1] = 'others'
  end
  return table.concat(out, ' and ')
end

-- An entry as it goes into the page: authors as above, journal macros spelled out.
local function page_bibtex(entry)
  local source = entry.source
  local authors = entry.fields.author
  if authors then
    local first, last = source:find(authors, 1, true)
    if first then source = source:sub(1, first - 1) .. page_authors(authors) .. source:sub(last + 1) end
  end
  return (source:gsub('(journal%s*=%s*{?)\\(%a+)(}?)', function(before, macro, after)
    local name = JOURNALS[macro:lower()]
    if not name then return nil end
    if before:sub(-1) == '{' then return before .. name .. after end
    return before .. '{' .. name .. '}' .. after
  end))
end

---------------------------------------------------------------------------
-- Cross-references
---------------------------------------------------------------------------

local KINDS = {
  fig = { name = 'Figure', names = 'Figures' },
  tbl = { name = 'Table', names = 'Tables' },
  sec = { name = 'Section', names = 'Sections' },
  eq = { name = 'Eq.', names = 'Eqs.' },
}

local function ref_kind(id)
  local prefix = id:match('^(%a+)%-')
  if prefix and KINDS[prefix] then return prefix end
  return nil
end

---------------------------------------------------------------------------
-- The filter
---------------------------------------------------------------------------

-- Code block languages, as the template's highlighter (Prism) names them.
local CODE_ALIASES = {
  js = 'javascript', py = 'python', sh = 'bash', shell = 'bash', zsh = 'bash', console = 'bash',
  html = 'markup', xml = 'markup', svg = 'markup', md = 'markdown', jl = 'julia', bib = 'bibtex',
  text = 'plain', txt = 'plain', c = 'clike', cpp = 'clike', java = 'clike',
}

local function list_of(value)
  if value == nil then return {} end
  local kind = pandoc.utils.type(value)
  if kind == 'List' then return value end
  return { value } -- a single value: Inlines (a string), a map...
end

-- Like stringify, but keeps what YAML strings parse into as raw TeX
-- ("\\mathbb{R}" in a macro definition).
local function raw_stringify(value)
  if pandoc.utils.type(value) ~= 'Inlines' then return stringify(value) end
  local parts = {}
  for _, el in ipairs(value) do
    if el.t == 'Str' or el.t == 'Code' or el.t == 'RawInline' then parts[#parts + 1] = el.text
    elseif el.t == 'Space' or el.t == 'SoftBreak' then parts[#parts + 1] = ' '
    elseif el.t == 'Math' then parts[#parts + 1] = el.text
    else parts[#parts + 1] = stringify(el) end
  end
  return table.concat(parts)
end

local MONTHS = { 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
                 'September', 'October', 'November', 'December' }

-- "2027-01-15" -> "January 15, 2027" (Distill parses the date in local time)
local function long_date(s)
  local y, m, d = s:match('^(%d%d%d%d)%-(%d%d)%-(%d%d)')
  if not y then return s end
  return MONTHS[tonumber(m)] .. ' ' .. tonumber(d) .. ', ' .. y
end

local function author_entries(meta)
  local list = meta.authors or meta.author
  local out = {}
  for _, a in ipairs(list_of(list)) do
    local entry = {}
    if pandoc.utils.type(a) == 'table' or (type(a) == 'table' and a.name) then
      entry.author = stringify(a.name or '')
      if a.url then entry.authorURL = stringify(a.url) end
      local affs = {}
      for _, aff in ipairs(list_of(a.affiliations or a.affiliation)) do
        if type(aff) == 'table' and aff.name then
          local item = { name = stringify(aff.name) }
          if aff.url then item.url = stringify(aff.url) end
          affs[#affs + 1] = item
        else
          affs[#affs + 1] = { name = stringify(aff) }
        end
      end
      if #affs > 0 then entry.affiliations = affs end
    else
      entry.author = stringify(a)
    end
    if entry.author ~= '' then out[#out + 1] = entry end
  end
  return out
end

function Pandoc(doc)
  local meta = doc.meta

  -- The bibliography, for narrative citations and to check keys.
  local bib = {}
  -- A relative path is read from the article's folder (where the .md is),
  -- then from the working folder.
  local input = PANDOC_STATE.input_files[1]
  local input_dir = input and input:match('^(.*)/[^/]*$')
  for _, path in ipairs(list_of(meta.bibliography)) do
    local file = stringify(path)
    local text = nil
    if input_dir and not file:match('^/') then text = read_file(input_dir .. '/' .. file) end
    text = text or read_file(file)
    if text then
      for key, entry in pairs(parse_bib(text)) do bib[key] = entry end
    else
      warn('cannot read the bibliography ' .. file)
    end
  end

  -- Sections are h2 (the title is the h1). If the article starts its
  -- sections at "#", move every heading down a level.
  local top = 6
  doc:walk({ Header = function(h) top = math.min(top, h.level) end })
  if top == 1 then
    doc = doc:walk({ Header = function(h) h.level = math.min(h.level + 1, 6) return h end })
  end

  -- 1. Number the equations and collect every id that can be referred to.
  local ids = {}
  local equations = {}
  local n_eq = 0
  doc = doc:walk({
    Header = function(h) if h.identifier ~= '' then ids[h.identifier] = 'sec' end end,
    Figure = function(f) if f.identifier ~= '' then ids[f.identifier] = 'fig' end end,
    Table = function(t)
      -- "Table: caption {#tbl-x}" (Quarto's way of naming a table)
      local blocks = t.caption.long
      local last = blocks[#blocks]
      if last and last.content and #last.content > 0 then
        local inl = last.content
        local str = inl[#inl]
        local id = str.t == 'Str' and str.text:match('^{#(tbl%-[%w%-_:%.]+)}$')
        if id then
          inl:remove(#inl)
          while #inl > 0 and (inl[#inl].t == 'Space' or inl[#inl].t == 'SoftBreak') do inl:remove(#inl) end
          t.identifier = id
        end
      end
      if t.identifier ~= '' then ids[t.identifier] = 'tbl' end
      return t
    end,
    Div = function(d) if d.identifier ~= '' then ids[d.identifier] = ref_kind(d.identifier) or 'div' end end,
    Span = function(s) if s.identifier ~= '' then ids[s.identifier] = 'span' end end,
    Inlines = function(inlines)
      local out = pandoc.Inlines({})
      local i = 1
      while i <= #inlines do
        local el = inlines[i]
        if el.t == 'Math' and el.mathtype == 'DisplayMath' then
          -- a label {#eq-x} after the maths, maybe after a space
          local j = i + 1
          if inlines[j] and (inlines[j].t == 'Space' or inlines[j].t == 'SoftBreak') then j = j + 1 end
          local label = inlines[j] and inlines[j].t == 'Str' and inlines[j].text
          local id, rest = nil, nil
          if label then id, rest = label:match('^{#(eq%-[%w%-_:%.]+)}(.*)$') end
          if id then
            n_eq = n_eq + 1
            equations[id] = n_eq
            ids[id] = 'eq'
            local tex = el.text:gsub('%s+$', '') .. ' \\tag{' .. n_eq .. '}'
            out:insert(pandoc.RawInline('html', '<d-math block id="' .. escape_html(id) .. '">'
              .. escape_html(tex) .. '</d-math>'))
            if rest and rest ~= '' then out:insert(pandoc.Str(rest)) end
            i = j + 1
          else
            out:insert(el)
            i = i + 1
          end
        else
          out:insert(el)
          i = i + 1
        end
      end
      return out
    end,
  })

  -- 2. Maths, citations and cross-references.
  local cited, cited_order = {}, {}
  local function ref_html(id, mode)
    local kind = ref_kind(id)
    if not ids[id] then warn('reference to an unknown id @' .. id) end
    local word = (mode ~= 'SuppressAuthor') and KINDS[kind].name or nil
    if kind == 'eq' then
      local n = equations[id]
      local label = '(' .. (n and tostring(n) or '??') .. ')'
      return '<a class="eq-ref" href="#' .. escape_html(id) .. '">'
        .. (word and (word .. '&nbsp;') or '') .. label .. '</a>'
    end
    return (word and (word .. '&nbsp;') or '') .. '<a class="fig-ref" href="#' .. escape_html(id) .. '"></a>'
  end

  doc = doc:walk({
    Math = function(m)
      if m.mathtype == 'DisplayMath' then
        return pandoc.RawInline('html', '<d-math block>' .. escape_html(m.text) .. '</d-math>')
      end
      return pandoc.RawInline('html', '<d-math>' .. escape_html(m.text) .. '</d-math>')
    end,

    Cite = function(c)
      local refs, keys, out = {}, {}, pandoc.Inlines({})
      for _, citation in ipairs(c.citations) do
        if ref_kind(citation.id) then refs[#refs + 1] = citation else keys[#keys + 1] = citation end
      end
      -- cross-references: "Figure 2", "Figure 2 and Figure 3"
      for i, citation in ipairs(refs) do
        if i > 1 then out:insert(pandoc.RawInline('html', i == #refs and ' and ' or ', ')) end
        out:extend(citation.prefix)
        if #citation.prefix > 0 then out:insert(pandoc.Space()) end
        out:insert(pandoc.RawInline('html', ref_html(citation.id, citation.mode)))
        out:extend(citation.suffix)
      end
      if #keys == 0 then return out end
      if #refs > 0 then out:insert(pandoc.Space()) end
      -- bibliography citations
      local list = {}
      for _, citation in ipairs(keys) do
        if not bib[citation.id] then
          warn('citation key @' .. citation.id .. ' is not in the bibliography')
        elseif not cited[citation.id] then
          cited[citation.id] = true
          cited_order[#cited_order + 1] = citation.id
        end
        list[#list + 1] = citation.id
      end
      local first = keys[1]
      if first.mode == 'AuthorInText' then
        local entry = bib[first.id]
        local names = entry and narrative_names(entry)
        if names then
          out:insert(pandoc.Str(names))
          out:insert(pandoc.RawInline('html', '&nbsp;'))
        elseif entry then
          warn('no author names for the narrative citation @' .. first.id)
        end
      end
      if #first.prefix > 0 then
        out:extend(first.prefix)
        out:insert(pandoc.Space())
      end
      out:insert(pandoc.RawInline('html', '<d-cite key="' .. escape_html(table.concat(list, ',')) .. '"></d-cite>'))
      local last = keys[#keys]
      if #last.suffix > 0 then
        -- "[@a, p. 3]": the template's citations have no locator, so it follows the number
        out:insert(pandoc.Str(','))
        out:insert(pandoc.Space())
        local suffix = last.suffix
        if suffix[1] and suffix[1].t == 'Str' then suffix[1].text = suffix[1].text:gsub('^,%s*', '') end
        out:extend(suffix)
      end
      return out
    end,
  })

  -- 3. Footnotes (their contents are converted by now).
  doc = doc:walk({
    Note = function(note)
      return pandoc.RawInline('html', '<d-footnote>' .. compact_html(note.content) .. '</d-footnote>')
    end,
  })

  -- 4. Blocks: figures, widgets, asides, headings, code and end matter.
  local end_matter = {}
  doc = doc:walk({
    Figure = function(f)
      local image, classes, extra = nil, {}, {}
      f:walk({ Image = function(img) image = image or img end })
      for _, cl in ipairs(f.classes) do classes[#classes + 1] = cl end
      local caption = compact_html(f.caption.long)
      if not image then
        -- a figure of other content (a table, say): keep its blocks
        return pandoc.Blocks({
          pandoc.RawBlock('html', '<figure' .. attr_html(f.identifier, classes) .. '>'),
        }) .. f.content .. pandoc.Blocks({
          pandoc.RawBlock('html', (caption ~= '' and ('<figcaption>' .. caption .. '</figcaption>') or '') .. '</figure>'),
        })
      end
      for _, cl in ipairs(image.classes) do
        if LAYOUTS[cl] or cl == 'external' then classes[#classes + 1] = cl end
      end
      local alt = image.attributes['fig-alt'] or html_text(caption)
      local img_attrs = { 'src="' .. escape_html(image.src) .. '"', 'alt="' .. escape_html(alt) .. '"', 'loading="lazy"' }
      if image.attributes.width then
        img_attrs[#img_attrs + 1] = 'style="width: ' .. escape_html(image.attributes.width) .. '"'
      end
      if not exists(image.src) and not image.src:match('^%a+:') then
        warn('figure ' .. (f.identifier ~= '' and f.identifier or '') .. ': no file ' .. image.src)
      end
      return pandoc.RawBlock('html', '<figure' .. attr_html(f.identifier, classes) .. '>\n'
        .. '<img ' .. table.concat(img_attrs, ' ') .. '>\n'
        .. (caption ~= '' and ('<figcaption>' .. caption .. '</figcaption>\n') or '')
        .. '</figure>')
    end,

    Div = function(d)
      if d.classes:includes('widget') then
        local id = d.identifier
        if id == '' then warn('a widget without an id (give it one such as #fig-name)') id = 'widget' end
        local src = d.attributes.src
        local fallback = d.attributes.fallback
        local classes = {}
        for _, cl in ipairs(d.classes) do if cl ~= 'widget' then classes[#classes + 1] = cl end end
        classes[#classes + 1] = 'widget'
        if not src then warn('widget ' .. id .. ' has no src="widgets/....js"') end
        if src and not exists(src) then warn('widget ' .. id .. ': no file ' .. src) end
        if not fallback then
          warn('widget ' .. id .. ' has no fallback="figures/....png" (every widget needs a static image)')
        elseif not exists(fallback) then
          warn('widget ' .. id .. ': no fallback file ' .. fallback)
        end
        local caption = compact_html(d.content)
        local mount = id .. '-mount'
        local html = '<figure' .. attr_html(id, classes) .. '>\n'
          .. '<div class="widget-mount" id="' .. escape_html(mount) .. '"'
          .. (d.attributes.height and (' style="min-height: ' .. escape_html(d.attributes.height) .. '"') or '')
          .. '></div>\n'
        if fallback then
          html = html .. '<noscript><img src="' .. escape_html(fallback) .. '" alt="'
            .. escape_html(d.attributes['fig-alt'] or html_text(caption)) .. '"></noscript>\n'
        end
        if caption ~= '' then html = html .. '<figcaption>' .. caption .. '</figcaption>\n' end
        html = html .. '</figure>'
        if src then
          html = html .. '\n<script src="' .. escape_html(src) .. '" data-mount="#' .. escape_html(mount) .. '"></script>'
        end
        return pandoc.RawBlock('html', html)
      end
      if d.classes:includes('aside') then
        return pandoc.RawBlock('html', '<aside' .. attr_html(d.identifier, {}) .. '>\n' .. blocks_html(d.content) .. '\n</aside>')
      end
      if d.classes:includes('acknowledgements') or d.classes:includes('acknowledgments') then
        end_matter[#end_matter + 1] = '<h3 id="acknowledgements">Acknowledgements</h3>\n' .. blocks_html(d.content)
        return pandoc.Blocks({})
      end
      if d.classes:includes('end-matter') then
        end_matter[#end_matter + 1] = blocks_html(d.content)
        return pandoc.Blocks({})
      end
      return nil
    end,

    Header = function(h)
      local extra = {}
      if h.classes:includes('unnumbered') then extra[#extra + 1] = 'no-toc' end
      if h.classes:includes('appendix') then extra[#extra + 1] = 'appendix' end
      if #extra == 0 then return nil end
      local classes = {}
      for _, cl in ipairs(h.classes) do
        if cl ~= 'unnumbered' and cl ~= 'appendix' then classes[#classes + 1] = cl end
      end
      local tag = 'h' .. h.level
      return pandoc.RawBlock('html', '<' .. tag .. attr_html(h.identifier, classes, extra) .. '>'
        .. inlines_html(h.content) .. '</' .. tag .. '>')
    end,

    Table = function(t)
      -- a captioned table: numbered "Table n" by the template
      local caption = compact_html(t.caption.long)
      if caption == '' and t.identifier == '' then return nil end
      local id = t.identifier
      t.identifier = ''
      t.caption = { long = pandoc.Blocks({}) }
      return pandoc.RawBlock('html', '<figure' .. attr_html(id, { 'plx-table' }) .. '>\n'
        .. (caption ~= '' and ('<figcaption>' .. caption .. '</figcaption>\n') or '')
        .. blocks_html({ t }) .. '\n</figure>')
    end,

    CodeBlock = function(c)
      local language = c.classes[1] or 'plain'
      language = CODE_ALIASES[language] or language
      return pandoc.RawBlock('html', '<d-code block language="' .. escape_html(language) .. '">'
        .. escape_html(c.text) .. '</d-code>')
    end,
  })

  -- 5. What the page template needs: the front matter as Distill's JSON,
  -- the BibTeX and the end matter.
  local fm = {
    title = stringify(meta.title or ''),
    description = stringify(meta.description or ''),
    authors = author_entries(meta),
    -- every formula is a <d-math>, so KaTeX does not scan the text for $$
    katex = { delimiters = pandoc.List({}) }, -- an empty JSON array
  }
  if meta.date then fm.published = long_date(stringify(meta.date)) end
  if meta.url then fm.url = stringify(meta.url) end
  if meta.github then fm.githubPath = stringify(meta.github) end
  -- tags, each linked to its page on the blog (Jekyll's default slugify)
  if meta.tags then
    local names = {}
    for _, item in ipairs(list_of(meta.tags)) do
      for word in stringify(item):gmatch('%S+') do names[#names + 1] = word end
    end
    local base = meta['tag-base'] and stringify(meta['tag-base']) or '/posts/tag/'
    local tags = {}
    for _, name in ipairs(names) do
      local slug = name:lower():gsub('[^%w]+', '-'):gsub('^%-+', ''):gsub('%-+$', '')
      tags[#tags + 1] = { name = name, url = base .. slug .. '/' }
    end
    if #tags > 0 then fm.tags = tags end
  end
  -- links: {name, url, icon} or bare URLs, shown as badges. As in the post
  -- layout (_layouts/post.liquid), the icon and the name follow from the
  -- address when not given: an arXiv number, a GitHub repository, or the host.
  if meta.links then
    local links = {}
    for _, item in ipairs(list_of(meta.links)) do
      local url, name, icon
      if pandoc.utils.type(item) == 'table' and item.url then
        url = stringify(item.url)
        name = item.name and stringify(item.name) or nil
        icon = item.icon and stringify(item.icon) or nil
      else
        url = stringify(item)
      end
      if url ~= '' then
        local host = (url:match('^%a+://([^/]+)') or ''):gsub('^www%.', '')
        local last = url:gsub('/+$', ''):match('([^/]+)$') or url
        local arxiv, github = host:find('arxiv.org', 1, true), host == 'github.com'
        icon = icon or (arxiv and 'ai ai-arxiv') or (github and 'fa-brands fa-github')
          or (host:find('doi.org', 1, true) and 'ai ai-doi') or 'fa-solid fa-link'
        name = name or (arxiv and (last:gsub('%.pdf$', ''))) or (github and last) or host
        links[#links + 1] = { name = name, url = url, icon = icon }
      end
    end
    if #links > 0 then fm.links = links end
  end
  if meta.journal then fm.journal = { title = stringify(meta.journal) } end
  if meta.license then
    if type(meta.license) == 'table' and meta.license.name then
      fm.license = { name = stringify(meta.license.name), url = meta.license.url and stringify(meta.license.url) or nil }
    else
      fm.license = { name = stringify(meta.license) }
    end
  end
  if meta.macros then
    local macros = {}
    for name, value in pairs(meta.macros) do macros[name] = raw_stringify(value) end
    fm.katex.macros = macros
  end
  local json = pandoc.json.encode(fm):gsub('</', '<\\/')
  meta['frontmatter-json'] = pandoc.RawBlock('html', json)
  -- Only the cited entries go into the page, so an article can use a large
  -- shared .bib (../../_bibliography/papers.bib).
  if #cited_order > 0 then
    local entries = {}
    for _, key in ipairs(cited_order) do entries[#entries + 1] = page_bibtex(bib[key]) end
    local text = table.concat(entries, '\n\n'):gsub('</script', '<\\/script')
    meta['bibtex'] = pandoc.RawBlock('html', text)
  end
  if #end_matter > 0 then
    meta['end-matter'] = pandoc.RawBlock('html', table.concat(end_matter, '\n'))
  end
  -- backdrop: a script that draws behind the title, loaded like a widget
  -- with data-mount naming the layer to draw in
  if meta.backdrop then
    local src = stringify(meta.backdrop)
    if not exists(src) then warn('backdrop: no file ' .. src) end
    meta['backdrop-src'] = pandoc.RawInline('html', escape_html(src))
  end
  if meta.toc == nil then meta.toc = true end
  if not meta.pagetitle and meta.title then meta.pagetitle = stringify(meta.title) end
  if meta.description then
    meta['description-meta'] = pandoc.RawInline('html', escape_html(stringify(meta.description)))
  end

  doc.meta = meta
  return doc
end
