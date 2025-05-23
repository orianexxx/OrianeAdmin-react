interface ContentTableSkeletonProps {
  limit: number;
}

export const ContentTableSkeleton = ({ limit }: ContentTableSkeletonProps) => {
  return (
    <>
      {Array.from({ length: limit }).map((_, index) => (
        <tr key={index} className="border-b">
          {/* Reel */}
          <td className="p-4 text-center">
            <div className="mx-auto h-[120px] w-[72px] bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* IG Engagement */}
          <td className="p-3 text-center">
            <div className="h-6 m-1 w-[120px] mx-auto bg-gray-200 rounded-md animate-pulse" />
            <div className="h-6 m-1 w-[120px] mx-auto bg-gray-200 rounded-md animate-pulse" />
            <div className="h-6 m-1 w-[120px] mx-auto bg-gray-200 rounded-md animate-pulse" />
            <div className="h-6 m-1 w-[120px] mx-auto bg-gray-200 rounded-md animate-pulse" />
          </td>
          {/* IG Published Date */}
          <td className="p-3 text-center">
            <div className="h-6 m-1 w-[110px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
            <div className="h-6 m-1 w-[110px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* IG User */}
          <td className="p-3 text-center">
            <div className="h-7 w-[100px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Oriane User */}
          <td className="p-3 text-center">
            <div className="h-7 w-[100px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Type */}
          <td className="p-3 text-center">
            <div className="h-7 w-[80px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Nb Alerts */}
          <td className="p-3 text-center">
            <div className="h-7 w-[60px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Added Date */}
          <td className="p-3 text-center">
            <div className="h-6 m-1 w-[110px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
            <div className="h-6 m-1 w-[110px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Status */}
          <td className="p-3 text-center">
            <div className="h-6 w-[80px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Actions */}
          <td className="p-3 text-center">
            <div className="h-8 w-[80px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
        </tr>
      ))}
    </>
  );
};
