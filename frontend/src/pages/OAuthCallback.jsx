import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

// This page handles the redirect from Google/GitHub OAuth
// Backend sends the token as a URL param: /oauth-callback?token=XXX
const OAuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    const error = searchParams.get('error');
    
    if (token) {
      localStorage.setItem('token', token);
      navigate('/dashboard', { replace: true });
    } else if (error) {
      navigate('/login?oauthError=true', { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  }, []);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-white text-sm">Signing you in...</p>
      </div>
    </div>
  );
};

export default OAuthCallback;
