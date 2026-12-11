import MessagesView from "./messages-view";
import { sampleConversations } from "./messages-data";
import { listings } from "../listings";

export default function MessagesPage() {
  // TODO: replace sampleConversations with the signed-in user's real conversations
  return <MessagesView initial={sampleConversations(listings)} />;
}
