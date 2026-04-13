import { NextRequest, NextResponse } from "next/server";
import {
  sendMessage,
  getConversation,
  getConversationsForUser,
  markMessagesAsRead,
} from "@/lib/messages-store";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");
    const username = searchParams.get("username");
    const partner = searchParams.get("partner");

    if (!username) {
      return NextResponse.json(
        { error: "El nombre de usuario es obligatorio" },
        { status: 400 }
      );
    }

    if (action === "conversations") {
      const conversations = getConversationsForUser(username);
      return NextResponse.json({ conversations });
    }

    if (action === "messages" && partner) {
      const messages = getConversation(username, partner);
      // Mark messages from partner as read
      markMessagesAsRead(partner, username);
      return NextResponse.json({ messages });
    }

    return NextResponse.json(
      { error: "Acción no válida" },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fromUser, toUser, content } = body;

    if (!fromUser || !toUser || !content) {
      return NextResponse.json(
        { error: "Usuario remitente, destinatario y contenido son obligatorios" },
        { status: 400 }
      );
    }

    if (!content.trim()) {
      return NextResponse.json(
        { error: "El mensaje no puede estar vacío" },
        { status: 400 }
      );
    }

    if (content.trim().length > 2000) {
      return NextResponse.json(
        { error: "El mensaje no puede tener más de 2000 caracteres" },
        { status: 400 }
      );
    }

    const message = sendMessage(fromUser, toUser, content);

    return NextResponse.json({ message }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
