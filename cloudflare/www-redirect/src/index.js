export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.hostname === "www.visionlab.ai.vn") {
      url.hostname = "visionlab.ai.vn";
      return Response.redirect(url.toString(), 301);
    }
    return new Response("Not found", { status: 404 });
  },
};
