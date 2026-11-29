/**
 * Root Vercel Serverless Function bridge -> delegates to portfolio-app/api/chat.js
 * Allows zero-config Vercel deployments directly from the repository root.
 */
module.exports = async function handler(req, res) {
  const mod = await import('../portfolio-app/api/chat.js');
  return mod.default(req, res);
};
