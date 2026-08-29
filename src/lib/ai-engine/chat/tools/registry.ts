import { assamServicesTool } from "./assam-services";
import { webSearchTool } from "./web-search";
import { yumpassServicesTool } from "./yumpass-services";

/**
 * Returns the set of server-side executable tools for the conversational AI stream.
 */
export function getChatTools() {
  return {
    get_assam_service_info: assamServicesTool,
    web_search: webSearchTool,
    search_yumpass_hotel: yumpassServicesTool,
  };
}

export type ChatToolsType = ReturnType<typeof getChatTools>;
