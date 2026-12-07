// The Bot API objects Coinbeat reads. Only the fields it uses, plus the widget objects of Bot API 10.4.

export type User = {
  id: number;
  is_bot: boolean;
  first_name: string;
  username?: string;
  language_code?: string;
  is_premium?: true;
};

export type ChatType = "private" | "group" | "supergroup" | "channel";

export type Chat = {
  id: number;
  type: ChatType;
  title?: string;
  username?: string;
};

export type MessageEntity = { type: string; offset: number; length: number };

export type Widget = {
  id?: string; // only a shared widget has one
  width?: number;
  height?: number;
  html: string;
  public_data?: string;
  chat_data?: string;
};

export type Message = {
  message_id: number;
  date: number;
  chat: Chat;
  from?: User;
  message_thread_id?: number;
  text?: string;
  entities?: MessageEntity[];
  widget?: Widget;
};

// A button that opens a chat picker, then the bot's inline mode there with `query` typed in.
export type SwitchInlineQueryChosenChat = {
  query?: string;
  allow_user_chats?: boolean;
  allow_bot_chats?: boolean;
  allow_group_chats?: boolean;
  allow_channel_chats?: boolean;
};

export type InlineKeyboardButton = {
  text: string;
  callback_data?: string;
  url?: string;
  switch_inline_query_chosen_chat?: SwitchInlineQueryChosenChat;
};

export type InlineKeyboardMarkup = { inline_keyboard: InlineKeyboardButton[][] };

export type CallbackQuery = {
  id: string;
  from: User;
  message?: Message;
  inline_message_id?: string;
  chat_instance: string;
  data?: string;
};

export type ChatMemberStatus = "creator" | "administrator" | "member" | "restricted" | "left" | "kicked";

export type ChatMemberUpdated = {
  chat: Chat;
  from: User;
  date: number;
  old_chat_member: { status: ChatMemberStatus; user: User };
  new_chat_member: { status: ChatMemberStatus; user: User };
};

// The bot itself, from getMe: inline mode is on when `supports_inline_queries`.
export type Bot = User & { supports_inline_queries?: boolean };

// `chat_type` is where the user types: `sender` is their private chat with the bot.
export type InlineQuery = {
  id: string;
  from: User;
  query: string;
  offset: string;
  chat_type?: "sender" | "private" | "group" | "supergroup" | "channel";
};

// An inline result the user sent. Telegram reports it only with inline feedback on, and gives
// `inline_message_id` only to a message with a keyboard.
export type ChosenInlineResult = { result_id: string; from: User; inline_message_id?: string; query: string };

// Coinbeat reads only `data` queries. TON wallet queries (`sign_data`, `sent_transaction`) keep their type alone.
export type WidgetQueryType = { type: "data" } | { type: "sign_data" } | { type: "sent_transaction" };

// A query from a widget in a message the bot sent. Answer within 15 seconds.
export type WidgetQuery = {
  id: string;
  from: User;
  chat?: Chat;
  message_id?: number;
  inline_message_id?: string;
  chat_instance: string;
  chat_type?: "sender" | ChatType;
  type: WidgetQueryType;
  data: string; // 1-64 bytes
  widget_id?: string; // only from a shared widget
};

// A query from a forwarded message with a shared widget.
export type SharedWidgetQuery = {
  id: string;
  from: User;
  type: WidgetQueryType;
  data: string;
  widget_id: string;
};

export type Update = {
  update_id: number;
  message?: Message;
  edited_message?: Message;
  callback_query?: CallbackQuery;
  inline_query?: InlineQuery;
  chosen_inline_result?: ChosenInlineResult;
  my_chat_member?: ChatMemberUpdated;
  widget_query?: WidgetQuery;
  shared_widget_query?: SharedWidgetQuery;
};

export type UpdateType = Exclude<keyof Update, "update_id">;

export const UPDATE_TYPES: readonly UpdateType[] = [
  "message",
  "edited_message",
  "callback_query",
  "inline_query",
  "chosen_inline_result",
  "my_chat_member",
  "widget_query",
  "shared_widget_query",
];

// What an update carries: Telegram puts exactly one of the optional fields in it.
export const updateType = (update: Update): UpdateType | "unknown" =>
  UPDATE_TYPES.find((type) => update[type] !== undefined) ?? "unknown";
