import { Router } from 'express';
import passport from '../config/passport.js';
import { oauthSuccess, oauthFailure } from '../controllers/oauthController.js';

const r = Router();

// Google OAuth
r.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
r.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/api/auth/oauth/failure' }),
  oauthSuccess
);

// Facebook OAuth
r.get('/facebook', passport.authenticate('facebook', { scope: ['email'] }));
r.get('/facebook/callback',
  passport.authenticate('facebook', { session: false, failureRedirect: '/api/auth/oauth/failure' }),
  oauthSuccess
);

r.get('/failure', oauthFailure);

export default r;
