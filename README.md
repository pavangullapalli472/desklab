# DeskLab

A browser-based IT service desk simulator for practising ITSM work: incidents, requests, changes and problems.

Each scenario gives you a realistic ticket. You investigate, fill in the record, write notes and submit it for a scored review with a model answer.

## What's inside

- 16 scenarios across three levels: Starter, Core and Advanced
- Incident, request, change and problem forms with required fields and calculated priority
- Lists with sorting and encoded-style queries, such as `priority=1^group=Service Desk`
- Work notes, caller comments, activity log and sample resolution targets
- Asset list and short help articles
- Free practice: create your own records from any list

## CSA study kit

The `csa` folder holds a study kit for the ServiceNow Certified System Administrator exam: 14 hands-on labs to do in a free developer instance, and a 36-question practice quiz with explanations. Open `csa/index.html`, or visit `/csa/` on the published site.

## Run it

Open `index.html` in a browser. There is nothing to install or build.

## Publish with GitHub Pages

1. In the repository, open **Settings > Pages**.
2. Under **Source**, choose **Deploy from a branch**.
3. Choose **main** and **/ (root)**, then **Save**.

## Add a scenario

Add an object to `SCENARIOS` in `data.js`. Copy an existing one and change the brief, checks and expected values.

## Good to know

- Progress is saved only in your browser.
- Notes are scored on key facts and length, not writing quality.
- Real workplaces differ in their priority matrix, states and resolution codes.

DeskLab is an independent practice tool with fictional data. It is not made by, connected to or endorsed by ServiceNow.
