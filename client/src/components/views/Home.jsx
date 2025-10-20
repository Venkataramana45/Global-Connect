import React from "react";
import { Card } from "../layouts/Card";
import { Link } from "react-router-dom";

export const Home = () => {
  return (
    <div className="flex items-center justify-center min-h-screen px-10">
      <div className="flex lg:gap-40 gap-20 lg:flex-row flex-col">
        <Link to="/random-chat">
          <Card
            title="Random Chat"
            caption="Meet strangers and build friendships"
          />
        </Link>
        <Link to="/public-chat">
          <Card
            title="Public Chat"
            caption="Chat with all users in GLOBAL CONNECT"
          />
        </Link>
      </div>
    </div>
  );
};
