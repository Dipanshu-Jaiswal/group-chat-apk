import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ChatInput } from "@/components/ChatInput";
import { MessageItem } from "@/components/MessageItem";
import { supabase } from "@/lib/supabase";
import { Message } from "@/types/message";

export default function ChatScreen() {
  const { username } = useLocalSearchParams<{ username?: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const listRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    if (!username) {
      router.replace("/");
      return;
    }

    loadMessages();
    const channel = subscribeToMessages();

    return () => {
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [username]);

  useEffect(() => {
    if (messages.length > 0) {
      listRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  async function loadMessages() {
    if (!supabase) {
      setIsLoading(false);
      Alert.alert(
        "Supabase is not configured",
        "Add your Supabase URL and Anon Key to an .env file.",
      );
      return;
    }

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      Alert.alert("Could not load messages", error.message);
    } else {
      setMessages(data ?? []);
    }

    setIsLoading(false);
  }

  function subscribeToMessages() {
    if (!supabase) {
      return null;
    }

    return supabase
      .channel("messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const insertedMessage = payload.new as Message;

          setMessages((currentMessages) => {
            const alreadyExists = currentMessages.some(
              (message) => message.id === insertedMessage.id,
            );

            if (alreadyExists) {
              return currentMessages;
            }

            return [...currentMessages, insertedMessage];
          });
        },
      )
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR") {
          Alert.alert("Realtime error", "Could not connect to realtime chat.");
        }
      });
  }

  // async function sendMessage() {
  //   const trimmedMessage = newMessage.trim();

  //   if (!trimmedMessage || !username || !supabase) {
  //     return;
  //   }

  //   setNewMessage("");

  //   const { data, error } = await supabase
  //     .from("messages")
  //     .insert({
  //       username,
  //       message: trimmedMessage,
  //     })
  //     .select();

  //   if (error) {
  //     console.log("SUPABASE ERROR:", error);
  //     console.log("ERROR MESSAGE:", error.message);

  //     setNewMessage(trimmedMessage);
  //     Alert.alert("Message not sent", error.message);
  //     return;
  //   }
  // }
  async function sendMessage() {
    const trimmedMessage = newMessage.trim();

    if (!trimmedMessage || !username || !supabase) {
      console.log("Validation failed:", {
        trimmedMessage,
        username,
        supabaseConfigured: !!supabase,
      });
      return;
    }

    const { data, error } = await supabase
      .from("messages")
      .insert({
        username,
        message: trimmedMessage,
      })
      .select();

    if (error) {
      Alert.alert("Supabase Error", `${error.code}: ${error.message}`);
      return;
    }

    setNewMessage("");
  }

  function renderMessage({ item }: { item: Message }) {
    return (
      <MessageItem message={item} isCurrentUser={item.username === username} />
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.safeArea}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <SafeAreaView style={styles.keyboardView}>
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Global Chat</Text>
          <View style={styles.headerSpacer} />
        </View>

        {isLoading ? (
          <View style={styles.centerContent}>
            <ActivityIndicator color="#2563EB" size="large" />
            <Text style={styles.loadingText}>Loading messages...</Text>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            style={styles.messagesScroller}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messagesList}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>No messages yet</Text>
                <Text style={styles.emptyText}>Send the first message.</Text>
              </View>
            }
            onContentSizeChange={() =>
              listRef.current?.scrollToEnd({ animated: true })
            }
          />
        )}

        <ChatInput
          value={newMessage}
          onChangeText={setNewMessage}
          onSend={sendMessage}
        />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#F3F4F6",
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderBottomColor: "#E5E7EB",
    borderBottomWidth: 1,
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  backButton: {
    paddingVertical: 6,
    width: 64,
  },
  backButtonText: {
    color: "#2563EB",
    fontSize: 16,
    fontWeight: "700",
  },
  headerTitle: {
    color: "#111827",
    flex: 1,
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
  },
  headerSpacer: {
    width: 64,
  },
  messagesScroller: {
    flex: 1,
  },
  messagesList: {
    flexGrow: 1,
    paddingBottom: 12,
    paddingTop: 16,
  },
  centerContent: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  loadingText: {
    color: "#6B7280",
    fontSize: 15,
    marginTop: 12,
  },
  emptyContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  emptyTitle: {
    color: "#111827",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 6,
  },
  emptyText: {
    color: "#6B7280",
    fontSize: 15,
  },
});
