const conversations = new Map()

export function getHistory(conversationID) {
    const history = conversations.get(conversationID) || []

    return [...history]
}
export function addMessage(conversationID, role, content) {
    if (!conversations.has(conversationID)) {
        conversations.set(conversationID , [])
    }

    const history = conversations.get(conversationID)

    history.push({
        role, content
    })
}



