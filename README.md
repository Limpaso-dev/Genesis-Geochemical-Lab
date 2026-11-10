# Genesis Geochemical Laboratory

Genesis laboratory website with MongoDB Atlas-backed assay reports, a Word-style certificate editor, printable and downloadable PDF certificates, and QR-code verification.

## Report workflow

1. A laboratory administrator opens `/admin/reports` and enters the admin access key.
2. The certificate opens as a page. Click any text to change it, use the toolbar for formatting, and paste cells from Excel straight into the sample table.
3. **Save** keeps a draft. Drafts can be incomplete and are never visible to the public.
4. **Print** or **Download PDF** checks the report, issues it, and only then produces the A4 certificate. Long jobs continue onto further pages.
5. The certificate QR code opens `/results/:id`, using the report's private random ID, and shows the full result.
6. Entering a job number at `/verify` only confirms that the certificate was issued, because job numbers can be guessed.

Changing what an issued certificate states stores the previous version in the `report_revisions` collection and shows the amendment date on the public result.

## MongoDB Atlas setup

1. Create an Atlas project and cluster.
2. Under **Database Access**, create a database user with read/write access to the `genesis_lab` database.
3. Under **Network Access**, allow the deployment to reach Atlas. Vercel functions do not have one fixed outbound IP on standard plans, so the common setup is `0.0.0.0/0` together with a strong database username/password.
4. Under **Connect > Drivers**, copy the Node.js connection string.
5. Copy `.env.example` to `.env` for local development and fill in:

```env
MONGODB_URI=mongodb+srv://...
MONGODB_DATABASE=genesis_lab
ADMIN_API_KEY=a-long-private-secret
```

Never commit `.env`.

## Vercel deployment

Add the same three values in **Vercel > Project Settings > Environment Variables**, then redeploy.

The Vite development server does not execute the `/api` serverless functions. For the complete local app, use the Vercel CLI:

```bash
npx vercel dev
```

## Commands

```bash
npm install
npm run lint
npm run build
```
