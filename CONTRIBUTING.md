 
# 🛠️ FixBuddy – Git & Contribution Guidelines

## 1. Basic Rule
- `main` is the **stable branch**.  
- ❌ Never work directly on `main`.  
- ✅ Every task must have its own branch.

---

## 2. Branch Naming
Use the format:  
`feature/feature-name-yourname`  

Examples:  
- `feature/homepage-janhavi`  
- `feature/booking-tanmay`  
- `feature/customer-dashboard-rahul`  
- `feature/partner-dashboard-ansh`  

For bug fixes:  
- `fix/navbar-janhavi`  
- `fix/booking-validation-tanmay`

---

## 3. First-Time Setup
```bash
git clone https://github.com/Janhavi-Pandey/FixBuddy.git
cd FixBuddy
npm install
```

Before starting your task:
```bash
git checkout main
git pull origin main
git checkout -b feature/your-feature-yourname
```

Example:
```bash
git checkout -b feature/booking-tanmay
```

---

## 4. Working Cycle
Work only on your own branch.  

After making changes:
```bash
git status
git add .
git commit -m "Add booking form"
git push -u origin feature/booking-tanmay
```

For future pushes:
```bash
git push
```

### ✅ Good commit messages:
- `Add homepage hero section`
- `Add service category cards`
- `Fix booking form validation`
- `Update navbar responsiveness`
- `Add booking status tracker`

### ❌ Avoid unclear messages:
- `changes`
- `update`
- `stuff`
- `final`
- `final2`
- `test`

---

## 5. Pull Request
After pushing your branch:  
- Go to **GitHub → Pull Requests → New Pull Request**  
- Create: `feature/booking-tanmay → main`  
- Add a short description of changes.  
- At least **one teammate must review and approve** before merging.  
- Do not merge unfinished or broken code.

---

## 6. After Your PR Is Merged
Update your local `main`:
```bash
git checkout main
git pull origin main
```

For your next task:
```bash
git checkout -b feature/next-feature-yourname
```

---

## 7. If Main Has New Changes While You Work
Update your branch:
```bash
git checkout main
git pull origin main
git checkout feature/your-branch
git merge main
```

If conflicts occur:
1. Open affected files.  
2. Resolve conflicts.  
3. Save files.  

Then:
```bash
git add .
git commit -m "Resolve merge conflicts"
git push
```

---

## 8. Working on the Same Feature
Multiple people can work on the same major feature, but use **separate branches**:  
- `feature/homepage-janhavi`  
- `feature/homepage-services-tanmay`  
- `feature/homepage-responsive-rahul`  

Avoid editing the same files/lines simultaneously.

---

## 9. Files That Must Not Be Committed
Do **NOT** commit:
- `node_modules/`  
- `.env`  
- `dist/`  

Never commit secrets (API keys, passwords, tokens).

---

## 10. Environment Variables
Create a local `.env` file:
```env
VITE_API_URL=
VITE_API_KEY=
```

Use `.env.example` for the team:
```env
VITE_API_URL=
VITE_API_KEY=
```

⚠️ Never put real API keys inside `.env.example`.

---

## 11. Before Creating a Pull Request
Check your branch:
```bash
git branch
git status
```

Then:
```bash
git add .
git commit -m "Describe the change"
git push
```

Before opening the PR:
- Ensure the project runs.  
- Test your feature.  
- Check responsive behavior.  
- No `.env` or secrets included.  
- No unnecessary files included.

---

## 12. Standard Team Workflow
```
main
↓
git checkout main
↓
git pull origin main
↓
create your own feature/name branch
↓
make changes
↓
git add .
↓
git commit
↓
git push
↓
Pull Request → main
↓
1 teammate reviews
↓
Fix review comments if needed
↓
Merge
↓
git checkout main
↓
git pull origin main
↓
create a new branch for the next task
```

---

## 13. FixBuddy Team Rule
When in doubt:  
**Branch → Work → Commit → Push → Pull Request → Review → Merge**  

🚫 Never push directly to `main`.


---

14. Code Review & QA Checklist
Before approving a pull request, reviewers must verify:

Code builds without errors (npm run dev and npm run build).

All dynamic 3D PNG assets in /public render correctly without broken links.

Responsive design works properly on mobile (<640px) and desktop screens.

No extraneous console logs, debugging lines, or untracked files are submitted.