const config = {
  proxyUrl:
    process.env.NODE_ENV === "production"
      ? "https://mjxvmxahie.us-east-1.awsapprunner.com/proxy"
      : "http://localhost:3000/proxy",
};

export default config;
