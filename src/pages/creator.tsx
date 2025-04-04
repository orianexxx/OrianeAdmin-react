import React from "react";
import { useParams } from "react-router-dom";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

const CreatorPage: React.FC = () => {
  const { username } = useParams<{ username: string }>();

  if (!username) {
    return <LoadingSpinner />;
  }

  return;
};

export default CreatorPage;
