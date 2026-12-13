# REM Admin: instructions for the REM team

REM Admin is where the REM team manages investors, their plans, projects and the website's call requests.

**Address:** `https://your-domain/admin` · sign in at `/admin/login` with your email and password.
The EN / MK switch on the sign-in page and in the header changes the language. Pages refresh by themselves every 15 seconds.

> Lost your password? Ask the person who runs the server to reset it (see [ACCESS-CONTROL.md](ACCESS-CONTROL.md#adding-another-admin)). After 5 wrong tries, wait one minute.

---

## 1. Plans (top of the page)
Every investor's confirmed plan, with filters:

| Filter | Shows |
|---|---|
| **All** | every plan |
| **Waiting for approval** | the investor confirmed; money is *reserved* |
| **Locked** | you approved; money is *locked* in the projects |
| **Change requests** | the investor asked to change a locked plan |

**Approve plan:** locks the reserved money on the chosen projects. Do this after the agreement with the investor is final.

**Change request:** the investor's note is shown. Choose:
- **Release for plan change:** all of their money is free again; they build and confirm a new plan.
- **Keep locked:** the plan stays as it is; the investor is told.

You **cannot edit** a confirmed plan yourself. That is on purpose: only the investor chooses where money goes.

## 2. Investor accounts
### Create an account
1. Fill in **New account**: first and last name, email, phone (optional), agreed capital in euros, privacy (anonymous or visible to other investors).
2. Click **Create account**.
3. An email with a **one-time link** goes to the investor. If the email could not be sent, the link is shown to you **once**: copy it and send it another way (e.g. WhatsApp).
4. The investor opens the link, sets a password, and from then on signs in at `/invest/login`.

Links work once and for 7 days (or `REM_INVITE_DAYS`).

### For an existing investor
| Button | What it does |
|---|---|
| **Email invite** / **Resend invite** | emails a new first-time link (they haven't set a password yet); any older link stops working |
| **Email new password link** | emails a link to set a new password (they already have one) |
| **Add funds** | adds money to their capital. It's immediately free for them to plan. This is the **only** way capital changes; investors can't change it |
| **Remove** | they can't sign in any more. If they have confirmed plans, those stay on the plans list |

## 3. Projects
Shows each project, how much is reserved and locked in it, and its investors.

**Mark finished:** use when a project is sold/completed. Everyone in it is paid back automatically:
- locked money gets the project's **target return** on top;
- money that was only reserved (not approved yet) is returned **without** a return.

Each investor sees the payout in their results and activity. This can't be undone, so check before clicking.

## 4. Website enquiries
Every **Book a call** request from the website (owners, people looking for a property, investors). The team inbox (`REM_INQUIRIES_TO`) also gets an email; replying to it replies to the visitor.

1. Open a request to read the details.
2. After you reach the person, set it to **Contacted**; when done, **Closed**.
3. For an investor enquiry, **Create investor account** fills in the New account form for you.

Filters: New / Contacted / Closed / All.

## 5. Reset sample data
Only visible in demo mode (`REM_DEMO=true`). It puts back the sample projects and investors and **deletes real investor data**. Website enquiries are never deleted. It is hidden and disabled on the live site.

## 6. Signing out
**Sign out** in the header. This signs out of REM Admin only; an investor signed in in the same browser stays signed in.

## Quick answers
| Question | Answer |
|---|---|
| Investor says the link doesn't work | It's used, expired or replaced. Click **Resend invite** / **Email new password link**. |
| Investor wants more money in their plan | **Add funds**; they then plan the new money themselves. |
| Investor wants to move locked money | They click **Request a change**; you **Release for plan change**. |
| Email to investor didn't arrive | Check spam. If sending failed, Admin shows the link once: send it directly. Ask the server admin to check the mail settings. |
| Wrong amount added | Funds can't be taken away from the screen; contact the server admin. |
