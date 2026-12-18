import {useParams} from "react-router-dom";
import {ISODatetime} from "../util";
import AssociatedMessages from "./AssociatedMessages";

const AssociatedMessagesTable = () => {
    const {conversationId, readableId} = useParams();
    console.log(`ConversationId: ${conversationId}, ReadableId: ${readableId}`);
    const date = new Date();
    date.setDate(date.getDate() - 30);
    const aMonthAgo = ISODatetime(date);
    return (
        <AssociatedMessages
            mottattDate={aMonthAgo}
            mottakId={readableId!!}
            conversationId={conversationId!!}
            ebms={true}
        />
    );
};

export default AssociatedMessagesTable;
