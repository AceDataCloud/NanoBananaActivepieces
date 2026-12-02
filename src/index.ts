import { createPiece } from '@activepieces/pieces-framework';
import { generate, edit, getTask, getTasks } from './lib/actions';
import { pieceAuth } from './lib/auth';
export const piece = createPiece({displayName:'Nano Banana',description:'Create and edit Nano Banana images through Ace Data Cloud and retrieve the original tasks. Independent Ace integration.',logoUrl:'https://cdn.acedata.cloud/859plc.jpg',authors:['Ace Data Cloud'],minimumSupportedRelease:'0.92.2',auth:pieceAuth,actions:[generate,edit,getTask,getTasks],triggers:[]});
