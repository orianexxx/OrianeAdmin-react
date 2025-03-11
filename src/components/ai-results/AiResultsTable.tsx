// /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { useState, useEffect } from "react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@radix-ui/react-label";
// import { IconBrandInstagram } from "@tabler/icons-react";
// import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
// import { Power, PowerOff } from "lucide-react";
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
//   AlertDialogDescription,
// } from "@/components/ui/alert-dialog";
// import { toast } from "sonner";
// import {
//   Tooltip,
//   TooltipProvider,
//   TooltipTrigger,
//   TooltipContent,
// } from "@/components/ui/tooltip";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   Pagination,
//   PaginationContent,
//   PaginationItem,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";

// import useApi from "@/hooks/useApi";
// import ImageWithProxy from "../common/ImageWithProxy";
// import { Badge } from "../ui/badge";
// import { BaseContent } from "@/types/content.types";

// export default function AiResultsTable() {
//   const { get, post, put } = useApi();
//   const [searchTerm, setSearchTerm] = useState<string>("");
//   const [data, setData] = useState<any[]>([]);
//   const [_loading, setLoading] = useState(false);
//   const [isDialogOpen, setIsDialogOpen] = useState(false);
//   const [_error, setError] = useState("");
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [url, setUrl] = useState("");
//   const [username, setUsername] = useState("");
//   const [selectedContent, setSelectedContent] = useState<any>(null);
//   const LIMIT = 25;
//   const [offset, setOffset] = useState(0);
//   const [nextPage, setNextPage] = useState(false);
//   const [prevPage, setPrevPage] = useState(false);
//   const [pageNumber, setPageNumber] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [activeTab, setActiveTab] = useState<"protected" | "watched">(
//     "protected"
//   );
//   const [count, setCount] = useState(0);

//   const renderProtectedRoleBadge = (isWatched: boolean) => {
//     let label = "";
//     let badgeClass = "";

//     if (isWatched) {
//       label = "Both";
//       badgeClass = "bg-purple-100 text-purple-700";
//     } else {
//       label = "Monitored";
//       badgeClass = "bg-blue-100 text-blue-700";
//     }

//     return (
//       <Badge className={`px-2 py-1 rounded-full ${badgeClass}`}>{label}</Badge>
//     );
//   };

//   const renderWatchedRoleBadge = (isMonitored: boolean) => {
//     let label = "";
//     let badgeClass = "";

//     if (isMonitored) {
//       label = "Both";
//       badgeClass = "bg-purple-100 text-purple-700";
//     } else {
//       label = "Watched";
//       badgeClass = "bg-green-100 text-green-700";
//     }

//     return (
//       <Badge className={`px-2 py-1 rounded-full ${badgeClass}`}>{label}</Badge>
//     );
//   };

//   const fetchAiResults = async (
//     offset = 0,
//     limit = LIMIT,
//     searchTerm?: string
//   ) => {
//     setLoading(true);

//     try {
//       const response = await get.aiResults(
//         offset,
//         limit,
//         searchTerm
//       );

//       if (!response || !response.data) {
//         throw new Error("Invalid API response");
//       }

//       setData(response.data);
//       setCount(response.total);

//       const calculatedTotalPages = Math.ceil(response.total / LIMIT) || 1;
//       setTotalPages(calculatedTotalPages);

//       setNextPage(offset + LIMIT < response.total);
//       setPrevPage(offset > 0);

//       setError("");
//     } catch (err) {
//       console.error("Error fetching content:", err);
//       setError("Failed to load content.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchWatchedContent = async (
//     offset = 0,
//     limit = 25,
//     searchTerm?: string
//   ) => {
//     setLoading(true);

//     try {
//       const response = await get.fetchWatchedContent(offset, limit, searchTerm);

//       if (!response || !response.data) {
//         throw new Error("Invalid API response");
//       }
//       setData(response.data);
//       setCount(response.total);

//       const calculatedTotalPages = Math.ceil(response.total / LIMIT) || 1;
//       setTotalPages(calculatedTotalPages);

//       setNextPage(offset + LIMIT < response.total);
//       setPrevPage(offset > 0);

//       setError("");
//     } catch (err) {
//       console.error("Error fetching content:", err);
//       setError("Failed to load content.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     setPageNumber(1);
//     setOffset(0);
//     if (activeTab === "protected") {
//       fetchProtectedContent(0, LIMIT, searchTerm);
//     } else {
//       fetchWatchedContent(0, LIMIT, searchTerm);
//     }
//   }, [activeTab, searchTerm]);

//   const handleAddContent = async () => {
//     setLoading(true);

//     try {
//       const response = await post.createProtectedContent(url, username);

//       if (response.success === false) {
//         toast.error("Error", {
//           description: response.message,
//         });
//       } else {
//         toast.success("Successful", {
//           description: "Content added!",
//         });
//       }

//       setUrl("");
//       setIsModalOpen(false);
//       if (activeTab === "protected") {
//         fetchProtectedContent(0, LIMIT, searchTerm);
//       } else {
//         fetchWatchedContent(0, LIMIT, searchTerm);
//       }

//       setData(response.data);
//     } catch (error: any) {
//       if (error.response?.data?.message?.includes("already monitored")) {
//         toast.error("Error", {
//           description: `This content is already monitored by ${username}.`,
//         });
//       } else {
//         toast.error("Error", {
//           description: `Failed to add content for ${username}`,
//         });
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     handleAddContent();
//   };

//   const handleOpenDialog = (content: BaseContent) => {
//     setSelectedContent(content);
//     setIsDialogOpen(true);
//   };

//   const handleCloseDialog = () => {
//     setIsDialogOpen(false);
//     setSelectedContent(null);
//   };

//   const handleToggleStatus = async (content: BaseContent) => {
//     if (!selectedContent) return;

//     try {
//       const updatedStatus =
//         content.status === "Active" ? "Not Active" : "Active";
//       if (activeTab === "protected") {
//         await put.updateProtectedContentStatusById(
//           selectedContent.id,
//           updatedStatus
//         );
//       } else {
//         await put.updateWatchedContentStatusById(
//           selectedContent.id,
//           updatedStatus
//         );
//       }

//       toast.success("Success", {
//         description: `Content status changed to "${updatedStatus}" successfully.`,
//       });

//       let updatedResponse;
//       if (activeTab === "protected") {
//         updatedResponse = await get.fetchProtectedContent();
//       } else {
//         updatedResponse = await get.fetchWatchedContent();
//       }

//       setData(updatedResponse.data);
//       handleCloseDialog();
//     } catch (error) {
//       console.error("Error updating content status:", error);
//       toast.error("Error", {
//         description: "Failed to update content status. Please try again.",
//       });
//     }
//   };

//   const goToNextPage = () => {
//     const newPageNumber = pageNumber + 1;
//     const newOffset = offset + LIMIT;

//     if (newPageNumber <= totalPages) {
//       setPageNumber(newPageNumber);
//       setOffset(newOffset);
//       if (activeTab === "protected") {
//         fetchProtectedContent(newOffset, LIMIT, searchTerm);
//       } else {
//         fetchWatchedContent(newOffset, LIMIT, searchTerm);
//       }
//     }
//   };

//   const goToPrevPage = () => {
//     const newPageNumber = pageNumber - 1;
//     const newOffset = offset - LIMIT;

//     if (newPageNumber >= 1) {
//       setPageNumber(newPageNumber);
//       setOffset(newOffset);
//       if (activeTab === "protected") {
//         fetchProtectedContent(newOffset, LIMIT, searchTerm);
//       } else {
//         fetchWatchedContent(newOffset, LIMIT, searchTerm);
//       }
//     }
//   };

//   const contentPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const newPage = parseInt(e.target.value, 10) || 1;
//     setPageNumber(newPage);
//   };

//   const contentPageSubmit = () => {
//     const validPageNumber = Math.min(Math.max(pageNumber, 1), totalPages);
//     const newOffset = (validPageNumber - 1) * LIMIT;
//     setPageNumber(validPageNumber);
//     setOffset(newOffset);
//     if (activeTab === "protected") {
//       fetchProtectedContent(newOffset, LIMIT, searchTerm);
//     } else {
//       fetchWatchedContent(newOffset, LIMIT, searchTerm);
//     }
//   };

//   const formatNumber = (num: number) => {
//     if (num >= 1000 && num < 1000000) {
//       return `${(num / 1000).toFixed(0)}K`;
//     } else if (num >= 1000000) {
//       return `${(num / 1000000).toFixed(0)}M`;
//     }
//     return num.toString();
//   };

//   const handleUserClick = (username: string) => {
//     setSearchTerm(username);
//   };

//   const paginatedContent = data;

//   return (
//     <div className="p-6 w-full">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-2xl font-semibold mb-6">Content</h1>
//         <div className="flex gap-3">
//           {activeTab === "protected" && (
//             <Button
//               className="bg-purple-500 hover:bg-purple-600"
//               onClick={() => setIsModalOpen(true)}
//             >
//               Add Content
//             </Button>
//           )}
//         </div>
//       </div>

//       {selectedContent && (
//         <AlertDialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
//           <AlertDialogContent>
//             <AlertDialogHeader>
//               <AlertDialogTitle>Are you sure?</AlertDialogTitle>
//               {selectedContent.status === "Active" ? (
//                 <AlertDialogDescription>
//                   Do you really want to deactivate this media from{" "}
//                   <strong>{selectedContent.protectedBy}</strong>?
//                 </AlertDialogDescription>
//               ) : (
//                 <AlertDialogDescription>
//                   Do you want to activate this media from{" "}
//                   <strong>{selectedContent.protectedBy}</strong>?
//                 </AlertDialogDescription>
//               )}
//             </AlertDialogHeader>
//             <AlertDialogFooter>
//               <AlertDialogCancel onClick={handleCloseDialog}>
//                 Cancel
//               </AlertDialogCancel>
//               {selectedContent.status === "Active" ? (
//                 <AlertDialogAction
//                   className="bg-red-500 hover:bg-red-600 text-white"
//                   onClick={() => handleToggleStatus(selectedContent)}
//                 >
//                   Confirm
//                 </AlertDialogAction>
//               ) : (
//                 <AlertDialogAction
//                   className="bg-green-500 hover:bg-green-600 text-white"
//                   onClick={() => handleToggleStatus(selectedContent)}
//                 >
//                   Confirm
//                 </AlertDialogAction>
//               )}
//             </AlertDialogFooter>
//           </AlertDialogContent>
//         </AlertDialog>
//       )}

//       {isModalOpen && (
//         <div
//           className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
//           onClick={() => setIsModalOpen(false)}
//         >
//           <div
//             className="bg-white rounded-lg shadow-lg w-full max-w-md p-6"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="text-right">
//               <button
//                 onClick={() => setIsModalOpen(false)}
//                 className="text-gray-500 hover:text-gray-700"
//               >
//                 &times;
//               </button>
//             </div>
//             <h2 className="text-lg font-semibold text-center mb-4">
//               Add Instagram Content
//             </h2>
//             <form onSubmit={handleSubmit} className="space-y-4">
//               <div className="space-y-2">
//                 <Label
//                   htmlFor="instagram-url"
//                   className="text-sm font-medium text-gray-700"
//                 >
//                   Instagram Post URL
//                 </Label>
//                 <div className="relative">
//                   <Input
//                     id="instagram-url"
//                     type="url"
//                     placeholder="https://www.instagram.com/p/..."
//                     value={url}
//                     onChange={(e) => setUrl(e.target.value)}
//                     className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
//                     required
//                   />
//                   <IconBrandInstagram className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
//                 </div>
//                 <div className="space-y-2">
//                   <Label
//                     htmlFor="username"
//                     className="text-sm font-medium text-gray-700"
//                   >
//                     Username
//                   </Label>
//                   <Input
//                     id="username"
//                     type="text"
//                     placeholder="Enter username"
//                     value={username}
//                     onChange={(e) => setUsername(e.target.value)}
//                     className="pl-3 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
//                     required
//                   />
//                 </div>
//               </div>
//               <Button
//                 type="submit"
//                 className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-2 px-4 rounded-md hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-all duration-300"
//               >
//                 Add Content
//               </Button>
//               <p className="text-center text-sm text-gray-500">
//                 Paste the URL of the Instagram post you want to add
//               </p>
//             </form>
//           </div>
//         </div>
//       )}

//       <Tabs
//         value={activeTab}
//         onValueChange={(value) => {
//           setActiveTab(value as "protected" | "watched");
//         }}
//         className="w-full"
//       >
//         <TabsList className="pl-3 flex gap-4 mb-4 max-w-[230px]">
//           <TabsTrigger value="protected">From Users</TabsTrigger>
//           <TabsTrigger value="watched">From Watchlist</TabsTrigger>
//         </TabsList>

//         <TabsContent value="protected">
//           <div className="flex justify-between items-center mb-6">
//             <Input
//               placeholder="Search content..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="max-w-sm"
//             />
//             <span className="text-sm text-gray-500">
//               {count != null ? formatNumber(count) : 0} records
//             </span>
//           </div>

//           <div className="border rounded-lg overflow-x-auto w-full">
//             <div className="flex-1">
//               <Table className="min-w-max w-full">
//                 <TableHeader className="bg-gray-50/80">
//                   <TableRow className="border-b">
//                     <TableHead className="text-center">Thumbnail</TableHead>
//                     <TableHead className="text-center">IG Engagement</TableHead>
//                     <TableHead className="text-center">
//                       IG Created date
//                     </TableHead>
//                     <TableHead className="text-center">IG User</TableHead>
//                     <TableHead className="text-center">Oriane User</TableHead>
//                     <TableHead className="text-center">Type</TableHead>
//                     <TableHead className="text-center">Nb Alerts</TableHead>
//                     <TableHead className="text-center">Created Date</TableHead>
//                     <TableHead className="text-center">Status</TableHead>
//                     <TableHead className="text-center">Actions</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {paginatedContent.length > 0 ? (
//                     paginatedContent.map((item) => (
//                       <TableRow key={item.id} className="hover:bg-gray-50">
//                         <TableCell className="py-4 text-center align-middle">
//                           <div className="flex flex-col items-center justify-center space-y-4 max-w-[70px] mx-auto">
//                             <TooltipProvider>
//                               <Tooltip>
//                                 <TooltipTrigger>
//                                   <div
//                                     className="relative w-full max-w-[70px] h-[120px] aspect-square rounded-lg overflow-hidden items-center justify-center bg-gray-50 border-gray-600 border-2"
//                                     onClick={() =>
//                                       window.open(
//                                         `https://www.instagram.com/reel/${item.code}`,
//                                         "_blank"
//                                       )
//                                     }
//                                   >
//                                     <ImageWithProxy
//                                       imageUrl={item.thumbnail_url}
//                                       altText={item.caption}
//                                       className="h-full w-full object-cover"
//                                     />
//                                     <div className="absolute top-[-5px] left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-full w-2 h-2 z-10"></div>
//                                     <div className="absolute inset-0 flex items-center justify-center">
//                                       <div className="bg-white rounded-full p-1">
//                                         <svg
//                                           xmlns="http://www.w3.org/2000/svg"
//                                           className="h-4 w-4 text-gray-700"
//                                           viewBox="0 0 24 24"
//                                           fill="currentColor"
//                                         >
//                                           <path d="M8 5v14l11-7z" />
//                                         </svg>
//                                       </div>
//                                     </div>
//                                   </div>
//                                 </TooltipTrigger>
//                                 <TooltipContent
//                                   className="bg-gray-800 max-w-[250px]"
//                                   data-side="right"
//                                 >
//                                   <p className="text-sm text-white">
//                                     {item.caption}
//                                   </p>
//                                 </TooltipContent>
//                               </Tooltip>
//                             </TooltipProvider>
//                           </div>
//                         </TableCell>
//                         <TableCell className="text-left align-middle">
//                           <div className="flex flex-col justify-center items-center h-full">
//                             <div className="space-y-1 text-left">
//                               <p className="font-semibold">
//                                 {formatNumber(item.ig_play_count) || 0} views
//                               </p>
//                               <p className="font-semibold">
//                                 {formatNumber(item.comment_count) || 0} comments
//                               </p>
//                               <p className="font-semibold">
//                                 {item.reshare_count != null
//                                   ? formatNumber(item.reshare_count)
//                                   : "0"}{" "}
//                                 shares
//                               </p>
//                               <p className="font-semibold">
//                                 {formatNumber(item.like_count) || 0} likes
//                               </p>
//                             </div>
//                           </div>
//                         </TableCell>
//                         <TableCell className="text-center">
//                           {new Date(item.updated_at).toLocaleDateString()}
//                         </TableCell>
//                         <TableCell className="text-center">
//                           <div className="flex flex-col items-center justify-center space-y-2">
//                             <Badge className="px-2 py-1 rounded-full bg-[#405de6] hover:bg-blue-300 text-white border-1 border-black">
//                               <a
//                                 target="_blank"
//                                 rel="noopener noreferrer"
//                                 className="font-medium"
//                               >
//                                 @{item.username}
//                               </a>
//                             </Badge>
//                           </div>
//                         </TableCell>
//                         <TableCell className="text-center">
//                           <div className="flex flex-col gap-2 items-center justify-center">
//                             {Array.isArray(item.protected_by) ? (
//                               item.protected_by.map(
//                                 (username: string, index: number) => (
//                                   <Badge
//                                     key={index}
//                                     className="px-2 py-1 rounded-full bg-primary text-white border-1 border-black hover:bg-purple-300"
//                                     onClick={() => handleUserClick(username)}
//                                   >
//                                     {username}
//                                   </Badge>
//                                 )
//                               )
//                             ) : (
//                               <Badge
//                                 className="px-2 py-1 rounded-full bg-primary text-white border-1 border-black hover:bg-purple-300"
//                                 onClick={() =>
//                                   handleUserClick(item.protected_by)
//                                 }
//                               >
//                                 {item.protected_by}
//                               </Badge>
//                             )}
//                           </div>
//                         </TableCell>
//                         <TableCell className="text-center">
//                           {renderProtectedRoleBadge(item.is_watched)}
//                         </TableCell>
//                         <TableCell className="text-center">
//                           {item.nbAlerts || 0}
//                         </TableCell>
//                         <TableCell className="text-center">
//                           {new Date(item.created_at).toLocaleDateString()}
//                         </TableCell>
//                         <TableCell className="text-center">
//                           {item.status}
//                         </TableCell>
//                         <TableCell className="text-center">
//                           <div className="relative">
//                             <Button
//                               variant="ghost"
//                               size="icon"
//                               onClick={() => handleOpenDialog(item)}
//                               className={`${
//                                 item.status === "Active"
//                                   ? "text-green-500"
//                                   : "text-red-500"
//                               } hover:text-opacity-80`}
//                             >
//                               {item.status === "Active" ? (
//                                 <PowerOff className="w-5 h-5" />
//                               ) : (
//                                 <Power className="w-5 h-5" />
//                               )}
//                             </Button>
//                           </div>
//                         </TableCell>
//                       </TableRow>
//                     ))
//                   ) : (
//                     <TableRow>
//                       <TableCell
//                         colSpan={8}
//                         className="text-center py-4 text-gray-500"
//                       >
//                         No user content found.
//                       </TableCell>
//                     </TableRow>
//                   )}
//                 </TableBody>
//               </Table>
//             </div>
//             <div className="flex justify-center w-full bg-gray-50 sticky bottom-0 z-10 shadow-md">
//               <Pagination>
//                 <PaginationContent>
//                   <PaginationItem>
//                     <PaginationPrevious
//                       href="#"
//                       onClick={goToPrevPage}
//                       className={
//                         !prevPage ? "cursor-not-allowed opacity-50" : ""
//                       }
//                       isActive={!prevPage}
//                     >
//                       Previous
//                     </PaginationPrevious>
//                   </PaginationItem>
//                   <PaginationItem className="flex items-center">
//                     <input
//                       type="number"
//                       value={pageNumber}
//                       onChange={contentPageInputChange}
//                       onBlur={contentPageSubmit}
//                       min={1}
//                       max={totalPages}
//                       className="w-12 text-center border rounded-md border-gray-300"
//                     />
//                     <span className="mx-2">/</span>
//                     <span className="mr-2">{totalPages}</span>
//                   </PaginationItem>
//                   <PaginationItem>
//                     <PaginationNext
//                       href="#"
//                       onClick={goToNextPage}
//                       className={
//                         !nextPage ? "cursor-not-allowed opacity-50" : ""
//                       }
//                       isActive={!nextPage}
//                     >
//                       Next
//                     </PaginationNext>
//                   </PaginationItem>
//                 </PaginationContent>
//               </Pagination>
//             </div>
//           </div>

//           <div className="mt-4 text-right text-sm text-gray-500">
//             Sum : {data.reduce((sum, item) => sum + item.nbAlerts, 0)}
//           </div>
//         </TabsContent>

//         <TabsContent value="watched">
//           <div className="flex justify-between items-center mb-6">
//             <Input
//               placeholder="Search content..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="max-w-sm"
//             />
//             <span className="text-sm text-gray-500">
//               {count != null ? formatNumber(count) : 0} records
//             </span>
//           </div>

//           <div className="border rounded-lg overflow-x-auto w-full">
//             <div className="flex-1">
//               <Table className="min-w-max w-full">
//                 <TableHeader className="bg-gray-50/80">
//                   <TableRow className="border-b">
//                     <TableHead className="text-center">Thumbnail</TableHead>
//                     <TableHead className="text-center">IG Engagement</TableHead>
//                     <TableHead className="text-center">
//                       IG Created date
//                     </TableHead>
//                     <TableHead className="text-center">IG User</TableHead>
//                     <TableHead className="text-center">Type</TableHead>
//                     <TableHead className="text-center">Nb Alerts</TableHead>
//                     <TableHead className="text-center">Created Date</TableHead>
//                     <TableHead className="text-center">Status</TableHead>
//                     <TableHead className="text-center">Actions</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {paginatedContent.length > 0 ? (
//                     paginatedContent.map((item) => (
//                       <TableRow key={item.id} className="hover:bg-gray-50">
//                         <TableCell className="py-4 text-center align-middle">
//                           <div className="flex flex-col items-center justify-center space-y-4 max-w-[70px] mx-auto">
//                             <TooltipProvider>
//                               <Tooltip>
//                                 <TooltipTrigger>
//                                   <div
//                                     className="relative w-full max-w-[70px] h-[120px] aspect-square rounded-lg overflow-hidden items-center justify-center bg-gray-50 border-gray-600 border-2"
//                                     onClick={() =>
//                                       window.open(
//                                         `https://www.instagram.com/reel/${item.code}`,
//                                         "_blank"
//                                       )
//                                     }
//                                   >
//                                     <ImageWithProxy
//                                       imageUrl={item.thumbnail_url}
//                                       altText={item.caption}
//                                       className="h-full w-full object-cover"
//                                     />
//                                     <div className="absolute top-[-5px] left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-full w-2 h-2 z-10"></div>
//                                     <div className="absolute inset-0 flex items-center justify-center">
//                                       <div className="bg-white rounded-full p-1">
//                                         <svg
//                                           xmlns="http://www.w3.org/2000/svg"
//                                           className="h-4 w-4 text-gray-700"
//                                           viewBox="0 0 24 24"
//                                           fill="currentColor"
//                                         >
//                                           <path d="M8 5v14l11-7z" />
//                                         </svg>
//                                       </div>
//                                     </div>
//                                   </div>
//                                 </TooltipTrigger>
//                                 <TooltipContent
//                                   className="bg-gray-800 max-w-[250px]"
//                                   data-side="right"
//                                 >
//                                   <p className="text-sm text-white">
//                                     {item.caption}
//                                   </p>
//                                 </TooltipContent>
//                               </Tooltip>
//                             </TooltipProvider>
//                           </div>
//                         </TableCell>
//                         <TableCell className="text-left align-middle">
//                           <div className="flex flex-col justify-center items-center h-full">
//                             <div className="space-y-1 text-left">
//                               <p className="font-semibold">
//                                 {formatNumber(item.ig_play_count) || 0} views
//                               </p>
//                               <p className="font-semibold">
//                                 {formatNumber(item.comment_count) || 0} comments
//                               </p>
//                               <p className="font-semibold">
//                                 {item.reshare_count != null
//                                   ? formatNumber(item.reshare_count)
//                                   : "0"}{" "}
//                                 shares
//                               </p>
//                               <p className="font-semibold">
//                                 {formatNumber(item.like_count) || 0} likes
//                               </p>
//                             </div>
//                           </div>
//                         </TableCell>
//                         <TableCell className="text-center">
//                           {new Date(item.created_at).toLocaleDateString()}
//                         </TableCell>
//                         <TableCell className="text-center">
//                           <div className="flex flex-col items-center justify-center space-y-2">
//                             <div className="flex flex-col items-center justify-center space-y-2">
//                               <Badge className="px-2 py-1 rounded-full bg-[#405de6] hover:bg-blue-300 text-white border-1 border-black">
//                                 <a
//                                   target="_blank"
//                                   rel="noopener noreferrer"
//                                   className="font-medium"
//                                 >
//                                   @{item.username}
//                                 </a>
//                               </Badge>
//                             </div>
//                           </div>
//                         </TableCell>
//                         <TableCell className="text-center">
//                           {renderWatchedRoleBadge(item.is_monitorized)}
//                         </TableCell>
//                         <TableCell className="text-center">
//                           {item.nbAlerts || 0}
//                         </TableCell>
//                         <TableCell className="text-center">
//                           {new Date(item.updated_at).toLocaleDateString()}
//                         </TableCell>
//                         <TableCell className="text-center">
//                           {item.status}
//                         </TableCell>
//                         <TableCell className="text-center">
//                           <div className="relative">
//                             <Button
//                               variant="ghost"
//                               size="icon"
//                               onClick={() => handleOpenDialog(item)}
//                               className={`${
//                                 item.status === "Active"
//                                   ? "text-green-500"
//                                   : "text-red-500"
//                               } hover:text-opacity-80`}
//                             >
//                               {item.status === "Active" ? (
//                                 <PowerOff className="w-5 h-5" />
//                               ) : (
//                                 <Power className="w-5 h-5" />
//                               )}
//                             </Button>
//                           </div>
//                         </TableCell>
//                       </TableRow>
//                     ))
//                   ) : (
//                     <TableRow>
//                       <TableCell
//                         colSpan={8}
//                         className="text-center py-4 text-gray-500"
//                       >
//                         No watched content found.
//                       </TableCell>
//                     </TableRow>
//                   )}
//                 </TableBody>
//               </Table>
//             </div>
//             <div className="flex justify-center w-full bg-gray-50 sticky bottom-0 z-10 shadow-md">
//               <Pagination>
//                 <PaginationContent>
//                   <PaginationItem>
//                     <PaginationPrevious
//                       href="#"
//                       onClick={goToPrevPage}
//                       className={
//                         !prevPage ? "cursor-not-allowed opacity-50" : ""
//                       }
//                       isActive={!prevPage}
//                     >
//                       Previous
//                     </PaginationPrevious>
//                   </PaginationItem>
//                   <PaginationItem className="flex items-center">
//                     <input
//                       type="number"
//                       value={pageNumber}
//                       onChange={contentPageInputChange}
//                       onBlur={contentPageSubmit}
//                       min={1}
//                       max={totalPages}
//                       className="w-12 text-center border rounded-md border-gray-300"
//                     />
//                     <span className="mx-2">/</span>
//                     <span className="mr-2">{totalPages}</span>
//                   </PaginationItem>
//                   <PaginationItem>
//                     <PaginationNext
//                       href="#"
//                       onClick={goToNextPage}
//                       className={
//                         !nextPage ? "cursor-not-allowed opacity-50" : ""
//                       }
//                       isActive={!nextPage}
//                     >
//                       Next
//                     </PaginationNext>
//                   </PaginationItem>
//                 </PaginationContent>
//               </Pagination>
//             </div>
//           </div>

//           <div className="mt-4 text-right text-sm text-gray-500">
//             Sum : {data.reduce((sum, item) => sum + item.nbAlerts, 0)}
//           </div>
//         </TabsContent>
//       </Tabs>
//     </div>
//   );
// }
