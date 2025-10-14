# Firestore Database Seeding

Complete seeding system for populating your portfolio's Firestore database with initial data.

## 🚀 Quick Start

### Method 1: Browser-Based Seeding (Recommended)

1. **Start your dev server:**
   ```bash
   npm run dev
   ```

2. **Navigate to the seed page:**
   ```
   http://localhost:5173/seed
   ```

3. **Click "Seed All Collections"**
   - Optionally check "Clear Existing Data" to replace current data
   - Or seed individual collections one at a time

### Method 2: Command Line Seeding (Advanced)

For production deployments or automated seeding:

1. **Install firebase-admin:**
   ```bash
   npm install --save-dev firebase-admin dotenv tsx
   ```

2. **Set up Firebase Admin credentials:**
   - Download service account key from Firebase Console
   - Save as `serviceAccountKey.json` in project root
   - Add to `.gitignore`: `serviceAccountKey.json`

3. **Add to `.env`:**
   ```bash
   FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
   ```

4. **Run the seeding script:**
   ```bash
   npm run seed
   ```

## 📁 File Structure

```
scripts/
├── seedData.ts           # All seed data (CUSTOMIZE THIS!)
├── seedClient.ts         # Client-side seeding functions
└── seedFirestore.ts      # Server-side seeding script (optional)

src/pages/
└── SeedPage.tsx          # Browser UI for seeding
```

## 📝 Customizing Your Data

Edit `scripts/seedData.ts` with your actual portfolio information:

```typescript
export const seedData = {
  aboutMe: [{
    name: 'Your Name',
    title: 'Your Title',
    bio: 'Your bio...',
    email: 'your.email@example.com',
    // ... customize all fields
  }],
  
  skills: [
    {
      name: 'React',
      category: 'frontend',
      proficiency: 95,
      // ... add your skills
    }
  ],
  
  projects: [
    {
      title: 'Your Project',
      description: '...',
      techStack: ['React', 'TypeScript'],
      // ... add your projects
    }
  ],
  
  // ... experience, contact
};
```

## 🎯 Data Structure

### About Me Collection
```typescript
{
  id: 'main',
  name: string,
  title: string,
  bio: string,
  tagline?: string,
  avatar?: string,
  email: string,
  location?: string,
  yearsOfExperience?: number,
  interests?: string[],
  values?: { title: string, description: string, icon: string }[],
  funFacts?: string[],
  socialLinks?: { [key: string]: string },
  resumeUrl?: string
}
```

### Skills Collection
```typescript
{
  name: string,
  category: 'frontend' | 'backend' | 'tools' | 'design',
  proficiency: number (0-100),
  yearsOfExperience?: number,
  icon?: string,
  description?: string,
  featured?: boolean,
  projects?: string[]
}
```

### Projects Collection
```typescript
{
  title: string,
  description: string,
  longDescription?: string,
  techStack: string[],
  imageUrl?: string,
  thumbnailUrl?: string,
  featured?: boolean,
  githubUrl?: string,
  liveUrl?: string,
  category?: string,
  status?: 'completed' | 'ongoing' | 'planned',
  features?: string[],
  highlights?: string[],
  metrics?: { [key: string]: any },
  startDate?: Date,
  endDate?: Date,
  role?: string,
  teamSize?: number
}
```

### Experience Collection
```typescript
{
  company: string,
  role: string,
  type?: 'Full-time' | 'Part-time' | 'Freelance' | 'Contract',
  startDate: Date,
  endDate?: Date,
  current?: boolean,
  location?: string,
  companyUrl?: string,
  companyLogo?: string,
  description: string[],
  achievements?: string[],
  technologies?: string[],
  highlights?: { [key: string]: any }
}
```

### Contact Collection
```typescript
{
  id: 'main',
  email: string,
  phone?: string,
  location?: string,
  availability?: string,
  preferredContact?: string,
  social?: { [key: string]: string },
  responseTime?: string,
  timezone?: string,
  openToWork?: boolean,
  openToFreelance?: boolean,
  openToCollaboration?: boolean
}
```

## 🔧 Seeding Options

### Browser UI Options

- **Clear Existing Data**: Delete all documents before seeding
- **Seed All**: Populate all collections at once
- **Seed Individual**: Populate one collection at a time

### Command Line Options

```bash
# Dry run (preview without changes)
npm run seed -- --dry-run

# Clear existing data before seeding
npm run seed -- --clear

# Verbose logging
npm run seed -- --verbose

# Combine options
npm run seed -- --clear --verbose
```

## 📊 What Gets Seeded

By default, the seed script populates:

| Collection   | Documents | Description                          |
|--------------|-----------|--------------------------------------|
| aboutMe      | 1         | Personal info, bio, social links     |
| skills       | 14        | Technical skills and proficiencies   |
| projects     | 4         | Portfolio projects                   |
| experience   | 4         | Work history                         |
| contact      | 1         | Contact information                  |
| **TOTAL**    | **24**    | **Total documents**                  |

## ⚠️ Important Notes

### Before Seeding

1. **Backup existing data** if you have any
2. **Verify Firebase connection** - check your `.env` file
3. **Customize seed data** in `scripts/seedData.ts`
4. **Check Firestore rules** - ensure you have write permission

### Images & Assets

The seed data uses placeholder images (`via.placeholder.com`). Replace with:
- Your actual image URLs
- Firebase Storage URLs
- CDN URLs (Cloudinary, Imgur, etc.)

Example:
```typescript
avatar: 'https://firebasestorage.googleapis.com/v0/b/your-project/o/avatar.jpg?alt=media'
```

### Date Handling

Dates in seed data use JavaScript `Date` objects:
```typescript
startDate: new Date('2022-06-01')
endDate: null  // for current positions
```

## 🚨 Troubleshooting

### "Permission denied" error
- Check Firestore security rules
- For development, use permissive rules:
  ```javascript
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /{document=**} {
        allow read, write: if true;  // DEVELOPMENT ONLY!
      }
    }
  }
  ```

### "Missing required environment variables"
- Ensure `.env` file exists in project root
- Verify all `VITE_FIREBASE_*` variables are set
- Restart dev server after changing `.env`

### "Cannot find module" errors
- Run `npm install` to ensure all dependencies are installed
- Check that Firebase is initialized properly

### Seed page not loading
- Ensure you've added the route to your router
- Check browser console for errors
- Verify Firebase config is correct

## 🔐 Security

### Development
For local development, you can use permissive Firestore rules.

### Production
**IMPORTANT:** Tighten security rules for production:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public read for portfolio data
    match /{collection}/{document} {
      allow read: if true;
      allow write: if false;  // No public writes!
    }
    
    // Admin-only writes (set up Firebase Auth)
    match /{collection}/{document} {
      allow write: if request.auth != null && 
                     request.auth.token.admin == true;
    }
  }
}
```

## � Privacy & Data Security

### Personal Data Protection

Your real portfolio data is kept private using `.gitignore`:

**Files in Repository:**
- ✅ `seedData.example.ts` - Template with placeholder data (committed)
- ❌ `seedData.ts` - Your actual data (gitignored, NOT committed)

**Setup Instructions:**

1. **Copy the example file:**
   ```bash
   cp seedData.example.ts seedData.ts
   ```

2. **Edit `seedData.ts` with your real information:**
   - Personal details (name, email, phone)
   - Real project data and images
   - Actual work experience
   - Social media links
   - Resume/CV links

3. **Never commit `seedData.ts`** - It's automatically ignored by Git

**What's Protected:**
- Email addresses
- Phone numbers
- Personal photos
- Company details
- Resume links
- Private project information

**Best Practices:**
- Keep a backup of `seedData.ts` in a secure location
- Use environment variables for sensitive API keys
- Update `seedData.example.ts` if you add new fields
- Review `.gitignore` to ensure personal data is excluded

## �📚 Next Steps

After seeding:

1. **Verify data** in Firebase Console
2. **Test your app** to ensure data displays correctly
3. **Update images** with your actual photos
4. **Customize content** to match your brand
5. **Set production security rules**

## 🔗 Related Documentation

- [Firebase Firestore Docs](https://firebase.google.com/docs/firestore)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [React Query Integration](../src/lib/react-query/README.md)

---

**Need help?** Check the [main README](../README.md) or open an issue.
