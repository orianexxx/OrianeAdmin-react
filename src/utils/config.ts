const config = {
  proxyUrl:
    process.env.NODE_ENV === "production"
      ? "https://oriane-backend.onrender.com/proxy"
      : "http://localhost:3000/proxy",
};

export default config;
