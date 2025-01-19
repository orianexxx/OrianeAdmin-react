const config = {
  proxyUrl:
    process.env.NODE_ENV === "production"
      ? import.meta.env.VITE_SERVER_PROXY
      : import.meta.env.VITE_LOCAL_PROXY,
};

export default config;
