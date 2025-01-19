const config = {
  proxyUrl:
    process.env.NODE_ENV === "production"
      ? import.meta.env.SERVER_PROXY
      : import.meta.env.LOCAL_PROXY,
};

export default config;
