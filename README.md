# Qwen-Image-3.5 API planning with n8n community node

Review a batch of product briefs before a render job. Keep each plan paired with its input row and catch invalid transparency settings early.

**3.5 planning stays offline.** Only an explicitly approved 2.1 task can generate an image and incur a charge.

[Qwen-Image-3.5 API](https://beatapi.io/qwen-image-3-5-api) · [EP19 on Spotify](https://open.spotify.com/episode/4C0ajkR5HI7aRy1VMzPmg2) · [2.1 API docs](https://beatapi.io/docs/api-reference/image-api/qwen-image-2-1) · [BeatAPI pricing](https://beatapi.io/pricing)

The [Qwen-Image-3.5 guide](https://beatapi.gitbook.io/beatapi/model-guides/qwen-image-3-5-api-guide) explains how DashScope bills for reference images.

![n8n community node for offline planning](assets/cover.svg)

## Prepare one plan per row

In self-hosted n8n, install `@beatapi/n8n-nodes-qwen-image-3-5` under Settings → Community Nodes. Add **Qwen-Image-3.5 Brief** and leave **Mode** on **Plan 3.5 Offline**.

Paste this into **Brief** and execute the node.

```json
{
  "prompt":
    "Cut out the mug.",
  "references": ["mug.png"],
  "keep": ["logo"],
  "edits": [
    "Make the lid blue."
  ],
  "transparent": true
}
```

The output has two steps and an alpha check. For multiple rows, put a brief object in each input’s `brief` field and use the expression `{{ $json.brief }}`. With Continue on Error enabled, route rows containing `error` to manual review.

Choose **Export 2.1 Comparison Only** to build one unsent body per valid row. Use a single instruction per row.

## What the planner checks

Keep credentials out of prompts and briefs. Offline plans repeat your input.

- Start with a prompt. Add up to 10 distinct references, 20 details to keep and 100 follow-up edits. Each compiled instruction can contain up to 5,000 characters.
- Choose a delivery preset of 1K or 2K and an optional ratio such as 1:1 or 16:9. For transparent output choose PNG or WebP. These are planning rules for this tool.
- Use simple image filenames or clean public HTTPS file URLs without credentials or query strings. File contents, DNS and reachability are never checked.
- Plans contain ordered steps, review checks and delivery settings. Every offline result has `submitted: false`. An invalid brief stops locally. There is no automatic retry or model switch.

The 2.1 export and paid task each accept one prompt. Remove later edits and replace local filenames with public HTTPS links. Prompt rewriting is off. The export alone sends nothing.

## Optional paid 2.1 comparison

Set `BEATAPI_STATE_DIR` to an absolute private directory (mode 0700) on persistent storage shared by your workers for this account. Use one stable job name per intended charge, 8–64 lowercase letters, digits, hyphens or underscores, starting with a letter or digit. Keep the same directory and job name across restarts.

Configure the **BeatAPI Image 2.1** credential in n8n. Keep keys out of workflow JSON. For each approved row select **Paid 2.1 Task** and enter a single instruction in **Brief**.

```json
{
  "prompt": "A blue mug",
  "resolution": "1K"
}
```

Set **Job** to a stable row identifier such as `mug-blue-01` and **Confirm Payment** to `PAY 2.1 1K x1 mug-blue-01`. Each distinct approved row can incur one charge. Keep approvals separate from untrusted input. Do not generate job names from execution IDs.

To check a task, select **Resume 2.1 Task** and supply its **Task ID**. Branch on `status` in addition to `error`. Never route an uncertain result back to creation.

Confirm exactly `PAY 2.1 1K x1` or `PAY 2.1 2K x1` followed by a space and the job name. Check pricing first. Each job sends at most one create request from that journal. Changing the name or losing the journal can allow a new charge.

Save `task_id`. The client waits as directed for up to three status checks with a 15-second total sleep budget. Resume by ID for queued, processing or check_required results. A repeated job returns the recorded ID or stops. For unknown or conflicting jobs, reconcile in the dashboard before any new submission. A failed task stops. A successful task returns an image URL. Treat the URL as private.

MIT © BeatAPI
