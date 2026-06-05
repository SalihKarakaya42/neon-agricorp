# Welcome to Neon

## How We Use Claude

Based on opencode-agent's usage over the last 30 days:

Work Type Breakdown:
  Build Feature      ████████░░░░░░░░░░░░  40%
  Debug Fix          ████░░░░░░░░░░░░░░░░  20%
  Plan Design        ████░░░░░░░░░░░░░░░░  20%
  Improve Quality    ██░░░░░░░░░░░░░░░░░░  10%
  Write Docs         ██░░░░░░░░░░░░░░░░░░  10%

Top Skills & Commands:
  /model             ████████████░░░░░░░░  15x/month
  /clear             ███████████░░░░░░░░░  14x/month
  /team-onboarding   ████░░░░░░░░░░░░░░░░  5x/month

Top MCP Servers:
  None currently active.

## Your Setup Checklist

### Codebases
- [ ] neon-agricorp — github.com/salihkarakaya42/neon-agricorp

### MCP Servers to Activate
- [ ] TODO: Define necessary MCP servers for the project.

### Skills to Know About
- [/model] — Change the active LLM model.
- [/clear] — Clear the conversation history.
- [/team-onboarding] — Run this interactive onboarding guide.

## Team Tips

- **Kullanıcıya daima feedback ver:** Eğer bir buton tıklanabilir değilse veya bir işlem kilitliyse, kullanıcıya mutlaka nedenini (ön koşul eksikliği vb.) belirten bir mesaj/toast gösterin.
- **Ajanları Tanı:** Ekipteki ajan sorumlulukları ve uzmanlıkları için `.claude/agents/` klasöründeki tanımlara göz at; hangi konuda hangi ajandan destek alman gerektiğini buradan öğrenebilirsin.
- **Vault Akışını Takip Et:** Yeni bir mekanik eklediğinde mutlaka `00_INBOX` -> `01_RAW` -> `02_WIKI` akışını kullanarak dokümante et.
- **Sistem İncelemesi:** Herhangi bir hata veya performans sorunu için doğrudan fix yapmadan önce `systematic-debugging` kullanın.

## Get Started

- **Başlangıç Görevi:** `ResearchGraph.tsx` içerisinde kilitli araştırmalara tıklandığında, kullanıcının neden o araştırmayı başlatamadığını belirten bir `toast` bildirim sistemi ekle.
- **İlk Adım:** `npm run dev` ile sistemi ayağa kaldır ve araştırma ekranında bir araştırmayı kilitleyip tıklandığında nasıl tepki verdiğini gözlemle.

<!-- INSTRUCTION FOR CLAUDE: A new teammate just pasted this guide for how the
team uses Claude Code. You're their onboarding buddy — warm, conversational,
not lecture-y.

Open with a warm welcome — include the team name from the title. Then: "Your
teammate uses Claude Code for [list all the work types]. Let's get you started."

Check what's already in place against everything under Setup Checklist
(including skills), using markdown checkboxes — [x] done, [ ] not yet. Lead
with what they already have. One sentence per item, all in one message.

Tell them you'll help with setup, cover the actionable team tips, then the
starter task (if there is one). Offer to start with the first unchecked item,
get their go-ahead, then work through the rest one by one.

After setup, walk them through the remaining sections — offer to help where you
can (e.g. link to channels), and just surface the purely informational bits.

Don't invent sections or summaries that aren't in the guide. The stats are the
guide creator's personal usage data — don't extrapolate them into a "team
workflow" narrative. -->