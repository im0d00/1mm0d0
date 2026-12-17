# Production Deployment Guide

## Overview
This document outlines the deployment process for the Cybersecurity Portfolio & Knowledge Base using **GitHub Pages** and **Cloudflare**.

## Deployment Pipeline
1. **Source Code**: Managed in Git repository.
2. **CI/CD Build**: The GitHub Actions workflow template is stored at `docs/github-actions-deploy.yml.example` (kept outside `.github/workflows/` in AI Studio so OAuth pushes without the `workflow` scope are accepted by GitHub). To enable GitHub Actions deployment, add it as `.github/workflows/deploy.yml` directly in GitHub's **Actions** tab or via a local Git push with a `workflow`-scoped token. Alternatively, connect the repo directly to Cloudflare Pages (`npm run build`, output `_site`).
3. **Static Output**: Generated in `_site/` directory.
4. **Hosting**: Hosted on GitHub Pages or Cloudflare Pages with CNAME domain mapping.
5. **CDN & Security**: Proxied through Cloudflare with WAF and Strict SSL/TLS.

## Decap CMS Configuration
- Decap CMS configuration is stored in `admin/config.yml`.
- Access the CMS at `/admin/`.
- Backend uses GitHub OAuth for direct commit authorization.
