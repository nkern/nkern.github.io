---
layout: post
title: How AI will make scientific peer review better (if we are careful)
date: 2026-10-10
tags: ai academia
author: Nicholas Kern
mathjax: true
description: 
mermaid:
  enabled: true
  zoomable: true
---

<script src="https://cdnjs.cloudflare.com/ajax/libs/mathjax/2.7.0/MathJax.js?config=TeX-AMS-MML_HTMLorMML" type="text/javascript"></script>

#### TL;DR
*I think carefully curated models, harnesses, and agentic frameworks could make certain aspects of scientific peer review much more fair, consistent, and high quality (on average), and scalable for the future. I strongly believe that a human, domain-expert scientist must still be central to peer review (and, alongside the journal and its editors, remain accountable for the pulished work). However, AI agents will make many of the painful, cumbersome parts of peer review more easy and scalable. Careful consideration must go into auditing these frameworks, particularly early on, for entrenched bias, quality, and fairness. I think journals should be responsible for developing their own peer review agentic frameworks, but the scientific community should also advance these tools openly themselves for transparency and auditability.*


## a breaking point

Academic journals are in an existential crisis in 2026: submissions are skyrocketing, average manuscript quality is decreasing (IMO), and sketicism around the trust-worthiness of academic publications is high. There's lots to discuss on this topic, but I've been thinking about the process of peer review in academic journals, and just quality control for publication repositories in general (e.g. arxiv). In late 2026, these institutions seem to be ripping at their seams.

The first thing to acknowledge is that academic journals are still in most fields the gate-keepers to academic success and progression. Journals serve an important purpose for establishing field-wide protocols for knoweldge production, dissemination, and iterative experimentation; however, it also can create somewhat perverse incentives for the individual scientist (who after all, is just a human being) in their quest to advance in their careers and keep their jobs. TL;DR, the publish-or-perish paradigm sometimes doesn't lead to excellent scientific work. The question of whether peer review is a net positive or net negative (and how we as academics should use it) is a different topic altogether. Here, I'm going to assume peer review is a useful part of the scientific establishment, and ask the question: how can peer review respond to the unique stresses of AI-accelerated science in 2026 and beyond. Many people have been thinking about this, and many (like myself) are increasingly thinking about this more.

Under the burden of an overwhelming number of somewhat questionable manuscript submissions, the arxiv, for example, is responding by temporarily banning authors who submit work that is clearly not fully human reviewed (i.e. has clear signals of AI writing), and is putting a cap on monthly submissions from authors. Another example: the ICLR 2027 conference recieved over 60k abstract submissions this year, with its year-after-year numbers rising exponentially in recent years, and is putting a cap on the number of submissions by an author. I've heard reviewers feel overwhelmed by the number of submissions they are tasked with reviewing, with many complaining that a large fraction of submissions are very low quality and obviously mostly AI generated. Limiting submissions seems not to be the optimal way to approach this, but is, for the time being, the only way to handle a freshly opened firehose. 

To be fair to the AI moment, peer review was already teetering on being broken and, in many journals except for the most prestigious journals, the quality of referee review was, let's say, highly variable in quality and rigor. Agent-driven science is accelerating scientific work (which can be a good thing) but in some cases it is giving scientists a perverse incentive to submit a large amount of low-quality work. This is pushing traditional peer review past its breaking point: if peer review is to survive, we need **new, scalable ways to review academic work rigorously** while also being holistic and **not entrenching strong biases[^fn1] into the review process**.

I think that this may be one of the areas where agentic AI actually helps to dramatically improve the way we do science as a whole. The beginning of the 2026 agentic era has been messy, but if we end up with our jobs and institutions at the other end, we may have a stronger system than what we started with (if we are careful). My optimistic take is that our response (whatever that is, see below for my thoughts), will make scientific publication and peer review much more consistent, higher-quality on average, and hopefully more fair than it was before. There are some important subtleties to consider however, which I'll discuss below.


## the obvious answer?

In a nutshell: if AI is going to do the science, we should let AI review the science. I don't actually think AI should be doing (all of) our science, so nor do I think AI should be doing (all of) our peer review; however, an agentic system for reviewing submissions, flagging very obviously poorly constructed work, and then initiating a back-and-forth review process with the authors fully autonomously would be a very big step in the right direction. There are lots of great ideas for how to do reproducible and robust science in an world full of AI scientists, ranging from all-open-source-all-the-time model, where we publish all of our data and code openly so that any scientist can launch their own agent to review the material. While this is noble (and I support versions of this), it is not a realistic expectation in academia: we often have good reasons not to fully open-source every single line of our code, data, and/or models (e.g. I have a grad student working on a series of projects that will take a year or so I don't want them to get scooped), which makes this particular peer review model not tenable in all cases.

Instead, in this piece, I contend that we should build strong AI agents that are specialized within sub-fields, and can engage directly with authors in the peer review process as a normal human peer reviewer would. However, this back and forth will be much quicker (yay!), and there will be a greater burden on the authors to respond promptly. These AI peer review agents will have some notion of what is an acceptable amount of rigor, what to push on, and what to leave for the authors' discretion. Ultimately, after "sufficient" back and forth with the authors, the AI agent will write a detailed report for a human scientist who will review it. This human reviewer can engage with the AI agent to help them learn about the paper and the author's responses. Then the human reviewer may choose to initiate a back and forth with the authors, if need be. 

This all will repeat until the human reviewer deems the manuscript either has or has not met the criterion for publication, and a decision will be made (by the human reviewer, and of course, the journal editor).
I think it is critically important (at least for now) that a human scientist is still in the loop, and is ultimately accountable (along with the journal and the editor) for the publication of the submited work.

Of course this immediately raises a number of concerns: what if they are biased? what if they just reject new ideas? what if they are super rigorous on one manuscript and then sandbag and return a weak response to another manuscript? **Yes--these are all concerns**, but let's remind ourselves of how (at times) bad human peer review can be. I think it's fairly obvious that a well-tuned (and continually audited) AI agent could dramatically raise the floor of peer review quality.
Again, these agents will have to be routinely monitored for fairness and holistic review: we don't want an AI to dismiss a novel, out-of-the-box idea that is seemingly unorthodox but possibly revolutionary (this already happens all the time in human-driven peer review, unfortunately). I think that an AI-initialized peer review thus stands to make it a more fair, consistent, and high quality endeavor.


## how to build them?

I think its understandable that a community-driven organization could build their own agents in the open, which would be really cool for the entire scientific community. But I also think individual journals will want their own journalistic taste reflected in their peer review: they may build their own agentic review systems, or take open models and adjust them to their standards.

The big questions: how to audit the agentic review? (trial and error over time probably--the good thing is that journals already have lots of examples of peer review gone well and peer review gone wrong to train on.) How to make them holistic and not simply accept commonly held doctrine, or to bias their review on things like authors' prior publication record, prestige, clout, inferred gender, etc.? Where to draw the line in getting an author to do that final null test? In many cases as a peer reviewer, there are things I'd like the authors to do, but I don't think it necessarily prevents them from publishing their work with their stated conclusions (I just ask them adjust their conclusions accordingly). In some cases, however, the work is missing a fundamental piece underlying their claims: when does an AI agent decide that additional work is nice to have or a need to have?

In my view, this is the critical point: we don't need super strong models for this. The models that exist can already do PhD caliber research--the sticking point will be emulating the taste and judgement of a domain-specific reviewer. Good peer review, in my opinion, is one that is skeptical of the authors work but is able to be convinced with appropriate evidence. Good peer review is not dogmatic about a particular approach or a particular outcome, but is seeking to align the author's statements with the evidence they present, and then ultimately asks whether those conclusions are worthy of being published in a journal. Knowing what to push on, what to concede, and ultimately where to draw the line on what needs to be revised to merit publication, is a very tricky thing to get right--that's the thing that will require the most thought, and is probably where most of the remaining human activity will lie in peer review. However, this is also something that is highly unstandardized (we can all sympathize with a wild peer review process), and this process of trying to standardize these standards could actually help improve the endeavor of science. To be fair, it is typically not something we ever teach our PhD students directly, some of whom then go on to become professional scientists and administer peer review themselves (thus why would we expect them to all do it with good judgement?).

## closing thoughts

2026 has been a crazy year, and scientists are truly feeling the heat of AI automation, myself included. I'm excited, in awe, and also uncertain about what this means for science going forward. But I'm hopeful that it will actually catalyze change that makes our institutions better in the long run, with academic peer review being one of the really big areas that wasn't really working all that well before, and hopefully will be made considerably better at the end of the tunnel.

PS: one final thought that comes to mind--I've felt that doing peer review was a somewhat thankless endeavor, a service to the community. I've never been a journal editor, but I imagine at times it may feel like this too (although I know being an editor can come with prestige etc., so some people seek these things out). I.e. I've always imagined working at or for a journal to be somewhat of a headache. However, in a twist of fate, if AI agents truly out-match human scientists at the engineering part of science, it may turn out that being a journal editor (or something equivalent, like an mega peer reviewer) may actually be the best suited role for human scientists after all (as boring and dystopian as that sounds)!


### footnotes
[^fn1]: it's worth asking whether bias, in small amounts, is actually desireable to a degree. To the extent that we cannot formally construct a "correct" review of a paper, each scientist's bias is sort of what makes them unique, and is what makes science a highly non-linear, at times serendipitous endeavor. Entrenched bias (e.g. I don't like astrophysicists), however, is obviously problematic, as is any bias that turns away new ideas simply because they are disruptive to an established paradigm.



