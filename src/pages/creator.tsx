import React from "react";
import { useParams } from "react-router-dom";
import CreatorMenu from "@/components/content/CreatorMenu";
import LoadingSpinner from "@/components/common/LoadingSpinner";

const CreatorPage: React.FC = () => {
  const { username } = useParams<{ username: string }>();

  if (!username) {
    return <LoadingSpinner />;
  }

  return <CreatorMenu username={username} />;
};

export default CreatorPage;
