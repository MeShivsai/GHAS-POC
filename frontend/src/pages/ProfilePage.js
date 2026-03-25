// pages/ProfilePage.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function ProfilePage({ match }) {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const userId = match?.params?.id;

    // 🚨 IDOR: Fetches any user's profile — no check it's the current user
    axios.get(`/users/profile?id=${userId}`)
      .then(res => setProfile(res.data.user))
      .catch(console.error);
  }, [match]);

  if (!profile) return <div>Loading...</div>;

  return (
    <div>
      <h1>User Profile</h1>
      {/* 🚨 Displaying SSN from server response */}
      <p>Name: {profile.username}</p>
      <p>Email: {profile.email}</p>
      <p>SSN: {profile.ssn}</p>            {/* Should NEVER be in UI */}
      <p>Credit Card: {profile.credit_card}</p>  {/* NEVER */}
    </div>
  );
}
