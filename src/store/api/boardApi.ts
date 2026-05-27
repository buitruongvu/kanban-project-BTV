import type { APIResponse } from "@/types/response.type";
import { baseApi } from "./baseApi";
import type { Board, BoardListResponse, Card, List } from "@/types/board.type";

interface CreateBoardRequest {
  title: string;
  description?: string;
  color: string;
}

interface CreateCardRequest {
  title: string;
  description?: string;
  listId: number;
}

interface CreateColumnRequest {
  title: string;
  boardId: number;
}

interface OrderColumn {
  id: number;
  position: number;
}

interface ReOrderColumnRequest {
  columns: OrderColumn[];
}

interface UpdateCardPositionRequest {
  listId?: number;
  position: number;
}

interface UpdateCardRequest {
  title?: string;
  description?: string;
}

export const boardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBoards: builder.query<
      APIResponse<BoardListResponse>,
      { page?: number; limit?: number; search?: string }
    >({
      query: (params = { page: 1, limit: 8, search: "" }) => {
        const { page, limit, search } = params;
        return `/boards?page=${page}&limit=${limit}&search=${search}`;
      },
      providesTags: [{ type: "Board", id: "LIST" }],
    }),
    createBoard: builder.mutation<APIResponse<Board>, CreateBoardRequest>({
      query: (boardData) => ({
        url: "/boards",
        method: "POST",
        body: boardData,
      }),
      invalidatesTags: [{ type: "Board", id: "LIST" }],
    }),
    getBoardById: builder.query<APIResponse<Board>, string>({
      query: (id) => `/boards/${id}`,
      providesTags: [{ type: "Board", id: "DETAIL" }],
    }),
    createCard: builder.mutation<APIResponse<Card>, CreateCardRequest>({
      query: (cardData) => ({
        url: "/cards",
        method: "POST",
        body: cardData,
      }),
      invalidatesTags: [{ type: "Board", id: "DETAIL" }],
    }),
    createColumn: builder.mutation<APIResponse<List>, CreateColumnRequest>({
      query: (columData) => ({
        url: "/columns",
        method: "POST",
        body: columData,
      }),
      invalidatesTags: [{ type: "Board", id: "DETAIL" }],
    }),
    reOrderColumn: builder.mutation<
      APIResponse<{ message: string }>,
      ReOrderColumnRequest
    >({
      query: (columnData) => ({
        url: "/columns/reorder",
        method: "PUT",
        body: columnData,
      }),
      // invalidatesTags: [{ type: "Board", id: "DETAIL" }],
    }),
    
    updateCard: builder.mutation<
      APIResponse<Card>,
      { cardId: number; cardData: UpdateCardRequest }
    >({
      query: ({ cardId, cardData }) => ({
        url: `/cards/${cardId}`,
        method: "PUT",
        body: cardData,
      }),
      invalidatesTags: [{ type: "Board", id: "DETAIL" }],
    }),

    updateCardPosition: builder.mutation<
      APIResponse<{ message: string }>,
      { cardId: number; data: UpdateCardPositionRequest }
    >({
      query: ({ cardId, data }) => ({
        url: `/cards/${cardId}/position`,
        method: "PUT",
        body: data,
      }),
      // invalidatesTags: [{ type: "Board", id: "DETAIL" }],
    }),

    shareBoard: builder.mutation<
      APIResponse<{ message: string }>,
      { boardId: number; memberData: { userId: number } }
    >({
      query: ({ boardId, memberData }) => ({
        url: `/boards/${boardId}/members`,
        method: "POST",
        body: memberData,
      }),
    }),
  }),
});

export const {
  useGetBoardsQuery,
  useCreateBoardMutation,
  useGetBoardByIdQuery,
  useCreateCardMutation,
  useCreateColumnMutation,
  useReOrderColumnMutation,
  useUpdateCardPositionMutation,
  useUpdateCardMutation,
  useShareBoardMutation,
} = boardApi;
