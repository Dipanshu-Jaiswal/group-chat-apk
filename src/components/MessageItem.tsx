import { StyleSheet, Text, View } from "react-native";

import { Message } from "@/types/message";

type MessageItemProps = {
  message: Message;
  isCurrentUser: boolean;
};

function formatTime(date: string) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) {
    console.log("Invalid date received:", date);
    return "Invalid date";
  }

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function MessageItem({ message, isCurrentUser }: MessageItemProps) {
  return (
    <View
      style={[
        styles.container,
        isCurrentUser ? styles.currentUserContainer : styles.otherUserContainer,
      ]}
    >
      <View
        style={[
          styles.card,
          isCurrentUser ? styles.currentUserCard : styles.otherUserCard,
        ]}
      >
        <Text style={styles.username}>{message.username}</Text>
        <Text style={styles.messageText}>{message.message}</Text>
        <Text style={styles.time}>{formatTime(message.created_at)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  currentUserContainer: {
    alignItems: "flex-end",
  },
  otherUserContainer: {
    alignItems: "flex-start",
  },
  card: {
    maxWidth: "82%",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  currentUserCard: {
    backgroundColor: "#DCEBFF",
    borderBottomRightRadius: 6,
  },
  otherUserCard: {
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 6,
  },
  username: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 4,
  },
  messageText: {
    color: "#111827",
    fontSize: 16,
    lineHeight: 22,
  },
  time: {
    alignSelf: "flex-end",
    color: "#6B7280",
    fontSize: 11,
    marginTop: 6,
  },
});
