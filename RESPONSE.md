# Part A: Product Thinking (Optional)

## 1. Questions I Would Ask

- Do you have data on which types of suggestions get skipped the most and what user feedback (if any) we got on why users skip them?  
- Is there any system on which the suggestions are categorized e.g based on their severity (High, Medium, Low)?
- How are the suggestions currently shown to users? Are they shown after the users create or edit all their planned content (in another step), or is it more real-time e.g. a user edits something and the suggestion comes 4-5 seconds later while not blocking the user from editing or creating other pieces of content?
- Ask the customer that asked to add this feature: "Users should be prevented from submitting for review until all AI suggestions have been actively reviewed and given a response."
  - What happened that led to this request? What problem should it solve?
  - What do "actively reviewed" and "given a response" mean for you? Is one click on accept or reject enough, or should the user also give a reason?
  - How do you feel about the possibility of making only high severity suggestions (if this classification exists) required and low severity ones optional? Because this looks like a pretty intense step which might have the risk of adding a lot of friction regarding how users use the product.
- Ask the stakeholder who wants a clearer audit trail:
  - Who would read the audit trail e.g compliance, managers or the human reviewer, and what do they need it for?
  - What should be saved for each suggestion e.g who responded, when, if they accepted or rejected it and the reason for rejecting it?
  - For how long should the audit trail be kept, and is there any regulation which requires it?

## 2. How I Would Gather More Information

- I would hop on meetings with relevant people or analyze other sources(available data and docs) to see in detail about the existing flows to understand in depth how things work and how product behaves because having context is "king". 
- Check if we already store when a user accepts or rejects a suggestion. This would show how much work the audit trail really needs.
- Human reviewers. Talk to them about what they send back most often and if those issues were already flagged by the AI.
- Check if other customers would want this, because a blocking rule might annoy them if it ships to everyone.
- Look at how similar products handle this e.g GitHub can require all pull request conversations to be resolved before merging but it is an optional setting per repo, and Grammarly or Google Docs let users accept or dismiss suggestions without blocking them.

## 3. Developer Ready Tickets

**Assumptions for all tickets**

- The customer and the other customers are fine with making high severity suggestions required, as long as it is a setting they can turn on and off.
- Suggestions already have a severity (High, Medium, Low) and a stable id.
- We have no record of what users and the AI did with a piece of content.
- Users already have a way to react to a suggestion, e.g by editing or creating the content based on the suggestion.

### Ticket 1: Audit trail foundation for actor actions

**Why**: This ticket sets up the structure for saving user and AI actions, and it can be reused for other features later.

**What to build**

- A table that saves actions with: actor (user or AI), actor id, action, target (e.g suggestion id), content id, content version, timestamp and an optional reason or extra data.
- Save these actions to start with: the AI creates a suggestion, a user reacts to a suggestion, a user submits content for review.
- A way to read the actions of one piece of content in order, so the reviewer can see them.

**Acceptance criteria**

- Every action listed above is saved with all fields.
- The actions of one piece of content can be loaded in the order they happened.
- Saving an action never blocks or slows down the user's action, e.g if saving fails the user can still continue.

**Open questions**

- How long should the actions be kept? 
- Who can see the audit trail, only reviewers or also admins?

### Ticket 2: Org setting to require a reaction on high severity suggestions

**Why**: Users skip obvious suggestions, which creates unnecessary review rounds. Blocking on every suggestion would add a lot of friction, so only high severity suggestions become required.

**What to build**

- An org setting "Require reaction to high severity suggestions", On or Off.
- When On, the user can not submit for review until every high severity suggestion has a reaction. Show how many are still open and a way to jump to them.
- Medium and low severity suggestions stay optional.

**Edge cases**

- The user edits the content and new high severity suggestions appear. These also need a reaction.
- The AI service is down or fails. The submit is not blocked.

**Acceptance criteria**

- With the setting Off, submitting works the same as today.
- With the setting On, submit is blocked while any high severity suggestion has no reaction, and works once all of them have one.
- If the AI service fails, the user can still submit.

**Open questions**

- What happens if suggestions are still generating when the user clicks submit?
- Should admins or urgent submits be able to skip the block?

**Dependencies**

- Design for the blocked submit message.

### Ticket 3: Feedback form when users submit without reacting to suggestions

**Why**: We don't know why users skip suggestions. Maybe the suggestions are low quality or not relevant, in which case the AI suggestion feature itself needs work. Asking the users is the fastest way to find out.

**What to build**

- When a user submits for review with suggestions that have no reaction, show a short form asking why, e.g "Not relevant", "Already fixed", "No time", "Other" with an optional text field.
- The form can be skipped, so it doesn't block the submit.
- Save the answer for the skipped suggestions.

**Acceptance criteria**

- The form shows only when there are suggestions without a reaction.
- Skipping the form still submits the content.
- Answers are saved and can be grouped by reason and by suggestion type.

**Open questions**

- Should the form show every time or only sometimes, so it doesn't annoy users?
- Should we offer some kind of reward to users who fill out the form, to encourage them to give feedback?