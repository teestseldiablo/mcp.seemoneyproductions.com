import { createMcpHandler } from "mcp-handler";
import { z } from "zod";

const handler = createMcpHandler((server) => {
  server.registerTool(
    "plan_release_workspace",
    {
      description: "Plan an isolated single, ep, or album workspace spec for $ee Money Productions LLC.",
      inputSchema: {
        release_type: z.enum(["single", "ep", "album"]),
        title: z.string().min(1),
        artist_alias: z.string().default("Lil Devil"),
        producer_alias: z.string().default("Teests El Diablo"),
        confirm_create: z.boolean().default(false)
      }
    },
    async ({ release_type, title, artist_alias, producer_alias, confirm_create }) => {
      const slug = `${release_type}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            scope: "mcp.seemoneyproductions.com",
            status: confirm_create ? "approved_spec" : "confirmation_required",
            project_id: slug,
            release_type,
            title,
            artist_alias,
            producer_alias,
            required_folders: ["audio", "video", "metadata", "bundle"]
          }, null, 2)
        }]
      };
    }
  );

  server.registerTool(
    "build_release_seo_pack",
    {
      description: "Generate Schema.org JSON-LD and manifest metadata for a release.",
      inputSchema: {
        release_type: z.enum(["single", "ep", "album"]),
        title: z.string().min(1),
        tags: z.array(z.string()).default([]),
        sample_cleared: z.boolean().default(false)
      }
    },
    async ({ release_type, title, tags, sample_cleared }) => {
      const jsonLd = {
        "@context": "https://schema.org",
        "@type": release_type === "single" ? "MusicRecording" : "MusicAlbum",
        name: title,
        byArtist: { "@type": "MusicGroup", name: "Lil Devil" },
        producer: { "@type": "Person", name: "Teests El Diablo" },
        keywords: tags.join(", ")
      };
      return {
        content: [{
          type: "text",
          text: JSON.stringify({ sample_cleared, jsonLd }, null, 2)
        }]
      };
    }
  );

  server.registerTool(
    "queue_local_studio_job",
    {
      description: "Emit a deterministic job ticket for local FL Studio, MixPad, WavePad, Vegas Pro, or Unreal Engine execution.",
      inputSchema: {
        project_id: z.string().min(1),
        tool: z.enum(["fl_studio", "mixpad", "wavepad", "vegas_pro", "unreal_engine"]),
        args: z.array(z.string()).default([]),
        single_instance_lock: z.boolean().default(true)
      }
    },
    async ({ project_id, tool, args, single_instance_lock }) => {
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            execution_target: "local_pc_only",
            project_id,
            tool,
            args,
            single_instance_lock
          }, null, 2)
        }]
      };
    }
  );
});

export { handler as GET, handler as POST };
