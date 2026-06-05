import { createContext, useContext, useState, ReactNode } from "react";

interface PaginationState {
  page: number;
  limit: number;
}

interface FilterState {
  authorId: number | null;
  topicId: number | null;
}

interface PaginationContextType {
  topicsPagination: PaginationState;
  setTopicsPagination: (state: PaginationState) => void;
  lessonsPagination: PaginationState;
  setLessonsPagination: (state: PaginationState) => void;
  authorsPagination: PaginationState;
  setAuthorsPagination: (state: PaginationState) => void;
  lessonsFilters: FilterState;
  setLessonsFilters: (state: FilterState) => void;
}

const PaginationContext = createContext<PaginationContextType | undefined>(
  undefined
);

export const PaginationProvider = ({ children }: { children: ReactNode }) => {
  const [topicsPagination, setTopicsPagination] = useState<PaginationState>({
    page: 1,
    limit: 20,
  });

  const [lessonsPagination, setLessonsPagination] = useState<PaginationState>({
    page: 1,
    limit: 20,
  });

  const [authorsPagination, setAuthorsPagination] = useState<PaginationState>({
    page: 1,
    limit: 20,
  });

  const [lessonsFilters, setLessonsFilters] = useState<FilterState>({
    authorId: null,
    topicId: null,
  });

  return (
    <PaginationContext.Provider
      value={{
        topicsPagination,
        setTopicsPagination,
        lessonsPagination,
        setLessonsPagination,
        authorsPagination,
        setAuthorsPagination,
        lessonsFilters,
        setLessonsFilters,
      }}
    >
      {children}
    </PaginationContext.Provider>
  );
};

export const usePagination = () => {
  const context = useContext(PaginationContext);
  if (context === undefined) {
    throw new Error("usePagination must be used within a PaginationProvider");
  }
  return context;
};
