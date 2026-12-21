/* DeskLab practice data. Every person, company, asset and ticket is fictional. */
const DATA = {
  me: "You (Service Desk)",
  groups: {
    "Service Desk": ["You (Service Desk)", "Mina Torres", "Callum Reid"],
    "Network Operations": ["Owen Park", "Leila Haddad"],
    "Identity & Access": ["Grace Lin", "Tom Aldous"],
    "End User Computing": ["Sam Okafor", "Jess Moran"],
    "Applications Support": ["Ravi Menon", "Ella Novak"],
    "Warehouse Systems": ["Dan Kovac", "Asha Pillai"],
    "Cyber Security": ["Noor Rahman", "Ben Whitlock"],
    "Database & Integration": ["Hugo Marsh", "Yuki Tan"]
  },
  categories: {
    "Inquiry / Help": ["General question", "How-to"],
    "Access": ["Account locked", "Password reset", "Permissions"],
    "Software": ["Email", "Operating system", "Business application"],
    "Hardware": ["Laptop", "Printer", "Monitor / display", "Handheld scanner"],
    "Network": ["Wireless", "VPN", "DNS", "Switch / cabling"],
    "Security": ["Phishing", "Malware", "Lost device"]
  },
  callers: ["Priya Nolan", "Marcus Webb", "Helen Cho", "Tariq Aziz", "Bianca Rossi", "Joel Sanders", "Anita Kaur", "Peter Lang", "Sophie Tran", "Liam Doyle", "Wendy Clarke", "Omar Farouk"],
  cis: [
    ["Corporate Directory", "Application service", "Identity & Access", "Operational", "Sign-in for all staff"],
    ["Remote Access VPN", "Network service", "Network Operations", "Operational", "Corporate Directory"],
    ["Email Service", "Application service", "Applications Support", "Operational", "Corporate Directory"],
    ["EASTDC-WLC-01", "Wireless controller", "Network Operations", "Degraded", "EASTDC-SW-CORE"],
    ["EASTDC-SW-CORE", "Network switch", "Network Operations", "Operational", "Eastside DC network"],
    ["EASTDC-AP-14", "Wireless access point", "Network Operations", "Operational", "EASTDC-WLC-01"],
    ["PickTrack WMS", "Business application", "Warehouse Systems", "Operational", "Eastside DC network"],
    ["Label Print Service", "Application service", "Warehouse Systems", "Operational", "PickTrack WMS"],
    ["PRN-HQ-L2-03", "Printer", "End User Computing", "Operational", "HQ print server"],
    ["LT-20418", "Laptop", "End User Computing", "Operational", "Assigned to Peter Lang"],
    ["LT-20977", "Laptop", "End User Computing", "Operational", "Assigned to Wendy Clarke"],
    ["RosterCloud", "SaaS application", "Applications Support", "Degraded", "External vendor"],
    ["FW-HQ-EDGE", "Firewall", "Network Operations", "Operational", "HQ internet link"],
    ["Customer Portal", "Business application", "Applications Support", "Operational", "Web gateway"]
  ],
  resolutionCodes: ["Solution provided", "Workaround provided", "Resolved by caller", "Resolved by request", "Resolved by change", "Resolved by problem", "Duplicate", "Known error", "User error", "No resolution provided"],
  holdReasons: ["Awaiting Caller", "Awaiting Change", "Awaiting Problem", "Awaiting Vendor"]
};

/* Seeded records give the queue some history and support the scenarios. */
const SEED = [
  { type: "incident", number: "INC0010001", caller: "Mina Torres", short: "Eastside DC: site-wide Wi-Fi outage", desc: "Major incident. All wireless clients at Eastside DC disconnected. Bridge open with Network Operations.", category: "Network", subcategory: "Wireless", ci: "EASTDC-WLC-01", impact: "1", urgency: "1", state: "In Progress", group: "Network Operations", assignee: "Owen Park" },
  { type: "incident", number: "INC0010002", caller: "Sophie Tran", short: "Label printing stopped at dock 4", desc: "Labels stopped mid-shift. Service restarted.", category: "Software", subcategory: "Business application", ci: "Label Print Service", impact: "2", urgency: "2", state: "Closed", group: "Warehouse Systems", assignee: "Dan Kovac", rcode: "Workaround provided", rnotes: "Restarted Label Print Service. Cause not identified." },
  { type: "incident", number: "INC0010003", caller: "Liam Doyle", short: "No labels coming out at packing bench 2", desc: "Queue full, nothing printing.", category: "Software", subcategory: "Business application", ci: "Label Print Service", impact: "2", urgency: "2", state: "Closed", group: "Warehouse Systems", assignee: "Asha Pillai", rcode: "Workaround provided", rnotes: "Restarted Label Print Service." },
  { type: "incident", number: "INC0010004", caller: "Tariq Aziz", short: "Label printers offline again", desc: "Third time this month.", category: "Software", subcategory: "Business application", ci: "Label Print Service", impact: "2", urgency: "2", state: "Resolved", group: "Warehouse Systems", assignee: "Dan Kovac", rcode: "Workaround provided", rnotes: "Restarted service. Memory use was at 98 percent." },
  { type: "incident", number: "INC0010005", caller: "Joel Sanders", short: "Second monitor not detected", desc: "Dock was replaced last week.", category: "Hardware", subcategory: "Monitor / display", impact: "3", urgency: "3", state: "In Progress", group: "End User Computing", assignee: "Sam Okafor" },
  { type: "incident", number: "INC0010006", caller: "Anita Kaur", short: "How do I set an out-of-office message?", desc: "Going on leave Friday.", category: "Inquiry / Help", subcategory: "How-to", ci: "Email Service", impact: "3", urgency: "3", state: "Resolved", group: "Service Desk", assignee: "Callum Reid", rcode: "Solution provided", rnotes: "Sent the steps and confirmed the reply works." },
  { type: "change", number: "CHG0030001", short: "Upgrade wireless controller firmware, Eastside DC", desc: "Firmware upgrade on EASTDC-WLC-01.", ctype: "Normal", risk: "Moderate", ci: "EASTDC-WLC-01", state: "Implement", group: "Network Operations", assignee: "Leila Haddad", window: "Today, early morning", plan: "Upload image, reboot controller, confirm access points rejoin.", backout: "Boot previous image from partition 2.", test: "Confirm 40 access points online and a scanner can connect." },
  { type: "change", number: "CHG0030002", short: "Replace HQ internet link", desc: "Carrier cutover of the HQ internet service.", ctype: "Normal", risk: "High", ci: "FW-HQ-EDGE", state: "Scheduled", group: "Network Operations", assignee: "Owen Park", window: "Saturday 22:00 to Sunday 02:00", plan: "Carrier cutover, then failover test.", backout: "Return to existing carrier link.", test: "Speed test and VPN connection." }
];

/* expect: field -> accepted values. checks: must = needed evidence, bad = unsafe or premature. */
const SCENARIOS = [
  {
    id: "s01", type: "incident", level: "Starter", title: "Locked out after a password change",
    brief: "Phone call. \"Hi, it's Priya from Payroll. I changed my password this morning and now I'm locked out every ten minutes. I can still do some paperwork but I need to get back in before lunch.\"",
    record: { caller: "Priya Nolan", short: "Can't log in" },
    checks: [
      { t: "Verify the caller's identity", r: "Priya answers the two security questions correctly.", must: 1 },
      { t: "Check the account in the directory", r: "Locked at 9:42, 9:53 and 10:04. The bad attempts come from a mobile device.", must: 1 },
      { t: "Ask about other signed-in devices", r: "\"Oh, my phone gets work email. I never updated the password there.\"", must: 1 },
      { t: "Unlock the account and update the phone's saved password", r: "Unlocked. No failed sign-ins for 15 minutes. Priya confirms she is working." },
      { t: "Reset the password straight away", r: "Priya now has another new password, and the phone still locks the account.", bad: "A second reset doesn't remove the old password saved on the phone." }
    ],
    expect: { category: ["Access"], subcategory: ["Account locked"], ci: ["Corporate Directory"], impact: ["3"], urgency: ["2"], group: ["Service Desk"], state: ["Resolved"], rcode: ["Solution provided"] },
    note: [/phone|mobile|device/i, "the phone as the source of the bad attempts"],
    comment: 1,
    lesson: "Repeated lockouts right after a password change nearly always mean a saved old password. Find the device before you reset anything.",
    model: "Verified ID. Directory shows repeated bad attempts from caller's mobile. Old password was saved in phone mail app. Unlocked account, updated phone, monitored 15 min with no further lockouts. Caller confirmed access."
  },
  {
    id: "s02", type: "incident", level: "Starter", title: "The printer that won't print",
    brief: "Portal ticket. \"Level 2 printer is broken. Nothing comes out. We're using the one on level 3 for now but it's a walk.\"",
    record: { caller: "Marcus Webb", short: "printer broken" },
    checks: [
      { t: "Ask who is affected", r: "\"All eight of us on level 2. No deadline, just annoying.\"", must: 1 },
      { t: "Check the print queue", r: "One 900 MB PDF is stuck at the top of the queue with 23 jobs behind it.", must: 1 },
      { t: "Clear the stuck job and print a test page", r: "Queue drains. Marcus confirms his document printed." },
      { t: "Order a replacement printer", r: "Procurement asks for the fault diagnosis. There isn't one.", bad: "Replacing hardware before checking the queue wastes time and money." }
    ],
    expect: { category: ["Hardware"], subcategory: ["Printer"], ci: ["PRN-HQ-L2-03"], impact: ["3", "2"], urgency: ["3"], group: ["Service Desk"], state: ["Resolved"], rcode: ["Solution provided"] },
    note: [/queue|stuck|job/i, "the stuck job in the queue"],
    comment: 1,
    lesson: "A workaround (the level 3 printer) lowers urgency. Also rewrite vague titles so the next person can find the ticket.",
    model: "Queue on PRN-HQ-L2-03 blocked by a 900 MB PDF with 23 jobs waiting. Removed job, queue cleared, test page printed. Caller confirmed."
  },
  {
    id: "s03", type: "incident", level: "Starter", title: "Presentation in ten minutes",
    brief: "Phone call. \"It's Helen Cho, the CFO. I'm in the boardroom, my laptop won't show on the screen and the board meeting starts in ten minutes.\"",
    record: { caller: "Helen Cho", short: "" },
    checks: [
      { t: "Ask what the screen shows", r: "\"It says No signal. The cable is plugged in.\"", must: 1 },
      { t: "Try wireless casting instead", r: "The slides appear. Helen can start on time.", must: 1 },
      { t: "Book a room check for the cable after the meeting", r: "End User Computing will test the cable at 2 pm." },
      { t: "Ask Helen to install display driver updates", r: "The laptop starts a 25-minute update.", bad: "Don't start a long update minutes before a deadline. Restore service first." }
    ],
    expect: { category: ["Hardware"], subcategory: ["Monitor / display"], impact: ["3"], urgency: ["1"], group: ["Service Desk"], state: ["Resolved"], rcode: ["Workaround provided"] },
    note: [/cast|wireless/i, "wireless casting as the workaround"],
    comment: 1,
    lesson: "Incident management restores service first. The cable isn't fixed, so the honest code is Workaround provided. A senior caller raises urgency through the deadline, not the job title.",
    model: "Boardroom display showed No signal over cable. Moved caller to wireless casting and meeting started on time. Cable fault not fixed: EUC to test at 14:00."
  },
  {
    id: "s04", type: "incident", level: "Core", title: "Site-wide Wi-Fi outage",
    brief: "Three calls in two minutes from Eastside DC. \"All the scanners dropped off. Nobody can pick. We've got 140 people standing around and trucks leaving at 11.\"",
    record: { caller: "Sophie Tran", short: "wifi down" },
    checks: [
      { t: "Confirm scope with the shift manager", r: "Every zone is affected. Wired PCs still work. There is no workaround for picking.", must: 1 },
      { t: "Check monitoring", r: "EASTDC-WLC-01 is unreachable. All 40 access points are offline.", must: 1 },
      { t: "Check recent changes", r: "CHG0030001, a firmware upgrade on this controller, ran early this morning.", must: 1 },
      { t: "Alert the major incident manager", r: "A bridge call opens with Network Operations in four minutes.", must: 1 },
      { t: "Ask staff to reboot every scanner", r: "140 people spend ten minutes rebooting. Nothing changes.", bad: "Monitoring points to the controller, so rebooting clients wastes time." }
    ],
    expect: { category: ["Network"], subcategory: ["Wireless"], ci: ["EASTDC-WLC-01"], impact: ["1"], urgency: ["1"], group: ["Network Operations"], state: ["In Progress"] },
    note: [/CHG0030001|firmware|change/i, "the recent firmware change (CHG0030001)"],
    comment: 1,
    lesson: "Whole site stopped with no workaround is Priority 1. Always check recent changes: they're a common cause of outages. Assign it and stay involved until the bridge is running.",
    model: "All wireless at Eastside DC down, 140 staff unable to pick, no workaround, trucks depart 11:00. EASTDC-WLC-01 unreachable, 40 APs offline. Possible cause: CHG0030001 firmware upgrade this morning. MIM engaged, bridge open."
  },
  {
    id: "s05", type: "incident", level: "Core", title: "Same outage, another caller",
    brief: "Portal ticket, five minutes into the Eastside DC outage. \"My scanner has no wifi. Zone C, Eastside. Please help.\"",
    record: { caller: "Liam Doyle", short: "scanner has no wifi" },
    checks: [
      { t: "Search open incidents for Eastside DC", r: "INC0010001 is an open Priority 1 for the same site and symptom.", must: 1 },
      { t: "Confirm Liam's site and symptom", r: "\"Yes, Eastside. Everyone near me is the same.\"", must: 1 },
      { t: "Open a second major incident", r: "The bridge now has two records to update.", bad: "One outage needs one major incident. Link the others to it." }
    ],
    expect: { category: ["Network"], subcategory: ["Wireless"], ci: ["EASTDC-WLC-01"], parent: ["INC0010001"], group: ["Network Operations", "Service Desk"], state: ["In Progress", "On Hold"] },
    note: [/INC0010001|parent|major/i, "the parent incident number"],
    comment: 1,
    lesson: "Link it as a child of INC0010001. Updates and resolution can then flow from the parent, and the report shows how many people were affected.",
    model: "Same site, time and symptom as major incident INC0010001. Linked as child. Caller told the outage is known and where updates will be posted."
  },
  {
    id: "s06", type: "incident", level: "Core", title: "I think I clicked something bad",
    brief: "Chat. \"Hi, I got an email about unpaid parking fines and clicked the link. It looked weird after I signed in. Should I just delete it?\"",
    record: { caller: "Bianca Rossi", short: "weird email" },
    checks: [
      { t: "Ask exactly what was entered and when", r: "\"My work email and password, about 20 minutes ago. I also approved a prompt on my phone.\"", must: 1 },
      { t: "Reset the password and revoke all sessions", r: "Done. One active session from an unfamiliar country was ended.", must: 1 },
      { t: "Ask Bianca to keep the email and report it with the report button", r: "Cyber Security now has the original message and headers.", must: 1 },
      { t: "Tell Bianca to delete the email", r: "The message is gone, along with the evidence.", bad: "Deleting removes evidence that Cyber Security needs." },
      { t: "Ask Bianca to forward it to her team as a warning", r: "Two colleagues click the link.", bad: "Forwarding a live phishing link spreads it." }
    ],
    expect: { category: ["Security"], subcategory: ["Phishing"], impact: ["2", "3"], urgency: ["1"], group: ["Cyber Security"], state: ["In Progress"] },
    note: [/password|credential|session|MFA|prompt/i, "that credentials were entered and sessions revoked"],
    comment: 1,
    lesson: "Entered credentials plus an approved prompt means an active compromise. Contain first, keep the evidence, then hand over with a timeline.",
    model: "Caller entered work credentials on phishing page ~20 min ago and approved MFA prompt. Password reset, all sessions revoked (one foreign session ended). Email reported and retained. Passed to Cyber Security to review sign-ins and mailbox rules."
  },
  {
    id: "s07", type: "incident", level: "Core", title: "Slow laptop, caller away",
    brief: "Portal ticket. \"Laptop is slow.\" No other detail.",
    record: { caller: "Peter Lang", short: "slow" },
    checks: [
      { t: "Email Peter for details", r: "Auto-reply: \"I'm on leave and back Thursday.\"", must: 1 },
      { t: "Check the device record", r: "LT-20418. Last seen online two days ago. Disk 96 percent full.", must: 1 },
      { t: "Remotely wipe temporary files anyway", r: "The laptop is offline. The job fails.", bad: "Don't change someone's device without contact, and it's offline anyway." }
    ],
    expect: { category: ["Hardware"], subcategory: ["Laptop"], ci: ["LT-20418"], impact: ["3"], urgency: ["3"], group: ["Service Desk"], state: ["On Hold"], hold: ["Awaiting Caller"] },
    note: [/leave|thursday|disk|96/i, "why it's on hold and when to follow up"],
    comment: 1,
    lesson: "On Hold needs a reason and a follow-up date. Many teams pause the SLA while they wait for a caller, so an unexplained hold looks like gaming the clock.",
    model: "Emailed caller, on leave until Thursday. LT-20418 offline, disk 96% full, likely cause. On hold awaiting caller. Follow up Thursday 10:00."
  },
  {
    id: "s08", type: "incident", level: "Core", title: "RosterCloud is down for everyone",
    brief: "Phone call from a depot manager. \"RosterCloud won't load for any of my supervisors. We've printed today's roster so we'll manage, but tomorrow's needs doing by 5 pm.\"",
    record: { caller: "Omar Farouk", short: "Roster system not working" },
    checks: [
      { t: "Test RosterCloud from your own PC", r: "Error 503. It fails from two different networks.", must: 1 },
      { t: "Check the vendor's status page", r: "\"Investigating: Australian region unavailable.\" Next update in 60 minutes.", must: 1 },
      { t: "Log a case with the vendor", r: "Vendor reference VC-88213.", must: 1 },
      { t: "Ask every supervisor to clear their browser cache", r: "Still error 503.", bad: "A 503 comes from the vendor's server, so browser steps can't fix it." }
    ],
    expect: { category: ["Software"], subcategory: ["Business application"], ci: ["RosterCloud"], impact: ["2", "1"], urgency: ["2"], group: ["Applications Support"], state: ["On Hold"], hold: ["Awaiting Vendor"] },
    note: [/VC-88213|vendor/i, "the vendor case number VC-88213"],
    comment: 1,
    lesson: "Many users affected, but a printed roster buys time until 5 pm. Record the vendor's reference so anyone can chase it.",
    model: "RosterCloud returns 503 from two networks. Vendor status page confirms regional outage. Vendor case VC-88213. Printed roster covers today, deadline 17:00. Next vendor update in 60 min."
  },
  {
    id: "s09", type: "incident", level: "Core", title: "Scanners not syncing in Zone B",
    brief: "Radio call passed on by the shift lead. \"Eight scanners in Zone B connect fine but picks aren't updating. Other zones are OK. We're writing picks on paper and falling behind.\"",
    record: { caller: "Tariq Aziz", short: "scanners not working zone B" },
    checks: [
      { t: "Check Wi-Fi in Zone B", r: "Strong signal. All eight scanners have an IP address and reach the network.", must: 1 },
      { t: "Compare a Zone B scanner with a Zone A scanner", r: "Zone B runs PickTrack client 5.2. Zone A runs 5.1. Version 5.2 was pushed last night.", must: 1 },
      { t: "Move two spare 5.1 scanners to Zone B", r: "Both sync normally, which helps while the fix is found." },
      { t: "Reboot the Zone B access point", r: "Healthy scanners in the next aisle drop out for three minutes.", bad: "The network was already proven healthy, so this caused a new disruption." }
    ],
    expect: { category: ["Hardware", "Software"], ci: ["PickTrack WMS"], impact: ["2"], urgency: ["2", "1"], group: ["Warehouse Systems"], state: ["In Progress"] },
    note: [/5\.2|version|update/i, "the client version difference (5.2 vs 5.1)"],
    comment: 1,
    lesson: "Comparing a broken unit with a working one is the fastest way to isolate a fault. Good evidence in the ticket saves the next team from repeating your checks.",
    model: "8 Zone B scanners connected but not syncing. Wi-Fi healthy. Affected units on PickTrack client 5.2 (pushed last night), working units on 5.1. Two spare 5.1 units deployed and syncing. Passed to Warehouse Systems to review 5.2 rollout."
  },
  {
    id: "s10", type: "incident", level: "Core", title: "An incident that isn't one",
    brief: "Portal ticket logged as an incident. \"I need Visio installed for a project starting next week.\"",
    record: { caller: "Joel Sanders", short: "Need Visio" },
    checks: [
      { t: "Check whether something is broken", r: "Nothing is broken. Joel has never had Visio.", must: 1 },
      { t: "Raise a catalogue request for Joel", r: "REQ0020050 created. His manager will get the approval.", must: 1 },
      { t: "Install Visio now to be helpful", r: "The licence count is now one over.", bad: "Skipping approval breaks licensing and leaves no audit trail." }
    ],
    expect: { impact: ["3"], urgency: ["3"], group: ["Service Desk"], state: ["Canceled", "Resolved"] },
    note: [/REQ0020050|request/i, "the new request number"],
    comment: 1,
    lesson: "Incident means something broke. Request means someone wants something. Converting it keeps incident reports honest. Teams differ on whether to cancel or resolve, so both score here.",
    model: "Not a fault: new software request. Raised REQ0020050 for caller, pending manager approval. Caller told to follow the request instead."
  },
  {
    id: "s11", type: "request", level: "Starter", title: "New starter on Monday",
    brief: "Catalogue request. Wendy Clarke needs an account, email and a laptop for a new analyst who starts Monday.",
    record: { caller: "Wendy Clarke", short: "New starter setup", approval: "Requested" },
    checks: [
      { t: "Check the approval", r: "Approved this morning by the department head.", must: 1 },
      { t: "Confirm start date, role and access profile", r: "Monday 8:30 am, HQ level 2, Standard Analyst profile.", must: 1 },
      { t: "Check laptop stock", r: "Four standard laptops available. Build takes one day." },
      { t: "Copy access from a senior analyst's account", r: "The new starter can now see payroll reports.", bad: "Copying a person's access also copies rights they don't need. Use the role profile." }
    ],
    expect: { approval: ["Approved"], rstate: ["Work in Progress"], group: ["Identity & Access", "Service Desk"] },
    note: [/monday|profile|analyst/i, "the start date and access profile"],
    comment: 1,
    lesson: "Approval first, then fulfilment. Accounts usually come before hardware because the laptop build needs one. Least privilege means using the role profile.",
    model: "Approved by department head. Starts Mon 08:30, HQ L2, Standard Analyst profile. Tasks: account and email (I&A), laptop build (EUC, 1 day), desk drop Friday."
  },
  {
    id: "s12", type: "request", level: "Core", title: "Access to the finance folder",
    brief: "Catalogue request. \"Please give me access to the Finance Month-End folder. My manager said it's fine.\"",
    record: { caller: "Anita Kaur", short: "Finance folder access", approval: "Not Yet Requested" },
    checks: [
      { t: "Look up the data owner", r: "The folder belongs to Helen Cho, CFO, not Anita's manager.", must: 1 },
      { t: "Ask what level of access is needed", r: "\"Read only, until the end of January.\"", must: 1 },
      { t: "Send the approval request to the data owner", r: "Sent. No answer yet.", must: 1 },
      { t: "Grant access now because a manager agreed", r: "Finance asks who approved this.", bad: "Only the data owner can approve, and a verbal yes isn't a record." }
    ],
    expect: { approval: ["Requested"], rstate: ["Pending"], group: ["Identity & Access", "Service Desk"] },
    note: [/owner|helen|read/i, "the data owner and the access level"],
    comment: 1,
    lesson: "Approval comes from whoever owns the data. Time-limited, read-only access is the smallest grant that does the job.",
    model: "Data owner is Helen Cho. Approval sent. Requested: read only, expires 31 January. Pending until owner responds."
  },
  {
    id: "s13", type: "change", level: "Advanced", title: "Plan a firewall upgrade",
    brief: "Network Operations asks you to draft the change for a firmware upgrade on FW-HQ-EDGE. HQ loses internet for about 20 minutes during the reboot. The vendor recommends it but there's no active threat.",
    record: { short: "Firewall upgrade", window: "Saturday 22:00 to 23:00" },
    checks: [
      { t: "Check the change calendar", r: "Conflict: CHG0030002 replaces the HQ internet link on Saturday night. Sunday 06:00 to 07:00 is free.", must: 1 },
      { t: "Confirm who is affected", r: "HQ only. Weekend security staff use the internet phone line, so they need notice.", must: 1 },
      { t: "Check that the config backup works", r: "Backup taken and restored on a test unit in eight minutes.", must: 1 },
      { t: "Log it as Emergency to skip the approval board", r: "The change manager rejects it.", bad: "Emergency is for urgent restoration or serious risk, not convenience." }
    ],
    expect: { ctype: ["Normal"], risk: ["Moderate", "High"], ci: ["FW-HQ-EDGE"], cstate: ["Assess"], group: ["Network Operations"], window: [/sunday/i] },
    plans: 1,
    lesson: "Approvers look for a clear window, a tested backout and proof that it worked. Two changes on the same internet path in one night makes any failure hard to trace.",
    model: "Window: Sunday 06:00-07:00. Plan: back up config, upload firmware, reboot, verify. Backout: restore old image and config (tested, 8 min), decide by 06:40. Test: internet, VPN, phone line, monitoring green."
  },
  {
    id: "s14", type: "change", level: "Advanced", title: "Urgent patch, live attack",
    brief: "Cyber Security calls. \"Customer Portal has a flaw that's being exploited right now. We need the vendor patch on tonight.\"",
    record: { short: "Patch portal", ctype: "Normal" },
    checks: [
      { t: "Get the security advice in writing", r: "Rated critical, active exploitation confirmed. Patch released today.", must: 1 },
      { t: "Contact the emergency approvers", r: "The emergency board can approve by phone within 30 minutes.", must: 1 },
      { t: "Test the patch in staging", r: "Installed cleanly. Sign-in and payments work.", must: 1 },
      { t: "Patch production now and do paperwork tomorrow", r: "The on-call team sees an unexplained restart and starts rolling it back.", bad: "Emergency changes still need approval and visibility, just faster." }
    ],
    expect: { ctype: ["Emergency"], risk: ["High", "Moderate"], ci: ["Customer Portal"], cstate: ["Authorize"], group: ["Applications Support"] },
    plans: 1,
    lesson: "An emergency change shortens the process but doesn't remove it. It goes to the emergency approvers and is reviewed afterwards.",
    model: "Critical flaw under active exploitation. Patch tested in staging. Plan: snapshot, patch node 1, verify, patch node 2. Backout: restore snapshot (10 min). Test: sign-in, payment, error rate for 30 min."
  },
  {
    id: "s15", type: "problem", level: "Advanced", title: "The label service keeps failing",
    brief: "Label printing has stopped three times this month. Each time someone restarts the service and closes the ticket. The operations manager wants it to stop happening.",
    record: { short: "Label printing issues" },
    checks: [
      { t: "Review the related incidents", r: "INC0010002, INC0010003 and INC0010004. All were fixed by restarting the service.", must: 1 },
      { t: "Look at memory use over time", r: "Memory climbs steadily for about nine days, then the service crashes.", must: 1 },
      { t: "Find out when it began", r: "The first failure came nine days after version 3.4 was installed.", must: 1 },
      { t: "Close it, because restarting works", r: "It fails again nine days later.", bad: "A restart is a workaround. The cause is still there." }
    ],
    expect: { ci: ["Label Print Service"], impact: ["2"], urgency: ["2"], pstate: ["Root Cause Analysis"], group: ["Warehouse Systems"] },
    note: [/memory|3\.4|nine|9 day/i, "the memory pattern or version 3.4"],
    workaround: 1,
    lesson: "Incidents restore service; problems remove the cause. Record the workaround straight away, then raise a change once the cause is confirmed.",
    model: "Three incidents (INC0010002-4) with the same symptom. Memory grows ~9 days then crash. Began after v3.4. Suspected memory leak. Workaround: scheduled restart every Sunday 03:00. Next: vendor logs, test v3.4.1, raise change."
  },
  {
    id: "s16", type: "incident", level: "Advanced", title: "Lost laptop on the train",
    brief: "Phone call at 6 pm. \"It's Wendy Clarke. I left my work laptop on the train about an hour ago. It has customer files on it. I've told the train company.\"",
    record: { caller: "Wendy Clarke", short: "lost laptop" },
    checks: [
      { t: "Verify the caller's identity", r: "Confirmed by calling back on the number in the directory.", must: 1 },
      { t: "Check encryption and last contact", r: "LT-20977. Disk encrypted. Last online at 4:52 pm.", must: 1 },
      { t: "Lock the device and revoke sessions", r: "Lock command queued. All sessions revoked.", must: 1 },
      { t: "Ask what data was on it", r: "\"A spreadsheet with about 200 customer names and phone numbers.\"", must: 1 },
      { t: "Wait until morning in case it turns up", r: "Fifteen hours pass with nothing done.", bad: "Containment and privacy assessment are time-sensitive." }
    ],
    expect: { category: ["Security"], subcategory: ["Lost device"], ci: ["LT-20977"], impact: ["2", "3"], urgency: ["1"], group: ["Cyber Security"], state: ["In Progress"] },
    note: [/encrypt|customer|200|lock/i, "encryption status and the data involved"],
    comment: 1,
    lesson: "The laptop is replaceable; the data is the incident. Customer details may trigger a privacy assessment, so Cyber Security needs the facts tonight. The replacement laptop is a separate request.",
    model: "Laptop LT-20977 left on train ~17:00. ID verified by callback. Disk encrypted, last online 16:52. Lock queued, sessions revoked. Contains ~200 customer names and phone numbers. Passed to Cyber Security for privacy assessment."
  }
];

const KB = [
  ["KB0001", "How priority is worked out", "Priority comes from impact (how many people or how much of the business) and urgency (how soon it hurts). You don't pick it directly.\n\nImpact 1 + Urgency 1 = Critical\n1 + 2, or 2 + 1 = High\n1 + 3, 2 + 2, or 3 + 1 = Moderate\n2 + 3, or 3 + 2 = Low\n3 + 3 = Planning\n\nA good workaround lowers urgency. A hard deadline raises it. Real workplaces often adjust this matrix."],
  ["KB0002", "Incident, request, problem or change?", "Incident: something that worked is now broken. Goal: restore service.\n\nRequest: someone wants something new, such as access, software or a laptop.\n\nProblem: the underlying cause of one or more incidents. Goal: stop it coming back.\n\nChange: a planned alteration to a live service. Goal: do it safely, with approval and a way back."],
  ["KB0003", "Work notes and comments", "Work notes are for IT staff. Include what you checked, what you found and what happens next.\n\nAdditional comments go to the caller. Use plain language: what's happening, what they need to do and when they'll hear from you.\n\nPutting internal detail in a caller comment is one of the most common mistakes on a real service desk."],
  ["KB0004", "When to put a ticket on hold", "Use On Hold only when you can't progress until someone else acts. Choose the matching reason: Awaiting Caller, Awaiting Change, Awaiting Problem or Awaiting Vendor.\n\nAlways record what you're waiting for and when you'll follow up."],
  ["KB0005", "Major incident basics", "1. Confirm the scope and that there's no workaround.\n2. Set impact and urgency to 1.\n3. Alert the major incident manager.\n4. Check recent changes.\n5. Link later reports as child incidents.\n6. Send updates at a fixed interval, even if nothing has changed."],
  ["KB0006", "Change types and stages", "Standard: low risk, repeated often, pre-approved.\nNormal: assessed and approved before it's scheduled.\nEmergency: needed urgently to restore service or remove a serious risk. Faster approval, reviewed afterwards.\n\nStages: New, Assess, Authorize, Scheduled, Implement, Review, Closed."],
  ["KB0007", "Filtering lists with a query", "The query box on each list uses the same style as an encoded query. Join conditions with ^\n\npriority=1\nstate!=Closed^group=Service Desk\nshortLIKElabel\ncallerISEMPTY\n\nFields: number, short, caller, category, ci, priority, state, group, assignee"],
  ["KB0008", "Repeated account lockouts", "If an account locks again soon after a password change, look for the old password saved on a phone, tablet, mapped drive or second computer.\n\nVerify the caller, find the source device, unlock, update the saved password, then watch for new failures."]
];
