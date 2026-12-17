const conversationHistory = []



export function getHistory(){
    console.log(...conversationHistory)
    return [...conversationHistory]
}

export function addMessage(role , content){
   conversationHistory.push({
    role ,
    content
   })
}