'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { 
  MessageCircle, 
  Check, 
  X, 
  Trash2, 
  AlertTriangle, 
  Clock, 
  User,
  Search,
  Filter,
  MoreVertical,
  Reply,
  ExternalLink,
  ThumbsUp,
  Edit,
  CheckCircle,
  XCircle,
  AlertCircle,
  Archive,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Mail,
  Hash,
  FileText,
  MessageSquare,
  Ban,
  ArrowRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Comment {
  id: string
  content: string
  authorName: string | null
  authorAvatar: string | null
  authorEmail: string | null
  likeCount: number
  isEdited: boolean
  status: string
  createdAt: string
  sessionId: string
  ipAddress: string | null
  post: {
    id: string
    title: string
    slug: string
  }
  author?: {
    id: string
    name: string | null
    avatar: string | null
  } | null
  parentId?: string | null
  replies?: Comment[]
}

interface StatusCounts {
  ALL: number
  PENDING: number
  APPROVED: number
  SPAM: number
  TRASH: number
}

const STATUS_CONFIG = {
  PENDING: { label: 'На модерации', color: 'yellow', icon: Clock },
  APPROVED: { label: 'Одобрены', color: 'green', icon: CheckCircle },
  SPAM: { label: 'Спам', color: 'red', icon: AlertCircle },
  TRASH: { label: 'Корзина', color: 'gray', icon: Archive },
}

const STATUS_COLORS = {
  PENDING: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
  APPROVED: 'bg-green-500/20 text-green-500 border-green-500/30',
  SPAM: 'bg-red-500/20 text-red-500 border-red-500/30',
  TRASH: 'bg-gray-500/20 text-gray-500 border-gray-500/30',
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function timeAgo(date: string): string {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000)
  
  if (seconds < 60) return 'только что'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} мин. назад`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} ч. назад`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} дн. назад`
  return formatDate(date)
}

export default function CommentsModerationPage() {
  const [comments, setComments] = useState<Comment[]>([])
  const [statusCounts, setStatusCounts] = useState<StatusCounts>({
    ALL: 0,
    PENDING: 0,
    APPROVED: 0,
    SPAM: 0,
    TRASH: 0
  })
  const [activeStatus, setActiveStatus] = useState('PENDING')
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedComments, setSelectedComments] = useState<string[]>([])
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [commentToDelete, setCommentToDelete] = useState<Comment | null>(null)
  const [expandedComments, setExpandedComments] = useState<string[]>([])
  const [showReplyDialog, setShowReplyDialog] = useState(false)
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0
  })

  const fetchComments = useCallback(async (status: string, page = 1) => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/admin/comments?status=${status}&page=${page}&perPage=20`)
      if (res.ok) {
        const data = await res.json()
        setComments(data.comments)
        setStatusCounts(data.statusCounts)
        setPagination({
          page: data.pagination.page,
          totalPages: data.pagination.totalPages,
          total: data.pagination.total
        })
        setSelectedComments([])
      }
    } catch (error) {
      console.error('Error fetching comments:', error)
      toast.error('Ошибка загрузки комментариев')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchComments(activeStatus)
  }, [activeStatus, fetchComments])

  const handleStatusChange = async (commentId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/comments/${commentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })

      if (res.ok) {
        toast.success('Статус обновлён')
        fetchComments(activeStatus, pagination.page)
      } else {
        toast.error('Ошибка обновления статуса')
      }
    } catch (error) {
      toast.error('Ошибка обновления статуса')
    }
  }

  const handleBulkStatusChange = async (newStatus: string) => {
    if (selectedComments.length === 0) return

    try {
      const res = await fetch('/api/admin/comments/bulk', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ids: selectedComments, 
          status: newStatus 
        })
      })

      if (res.ok) {
        toast.success(`Обновлено ${selectedComments.length} комментариев`)
        fetchComments(activeStatus, pagination.page)
      } else {
        toast.error('Ошибка массового обновления')
      }
    } catch (error) {
      toast.error('Ошибка массового обновления')
    }
  }

  const handleDelete = async () => {
    if (!commentToDelete) return

    try {
      const res = await fetch(`/api/admin/comments/${commentToDelete.id}`, {
        method: 'DELETE'
      })

      if (res.ok) {
        toast.success('Комментарий удалён')
        setShowDeleteDialog(false)
        setCommentToDelete(null)
        fetchComments(activeStatus, pagination.page)
      } else {
        toast.error('Ошибка удаления')
      }
    } catch (error) {
      toast.error('Ошибка удаления')
    }
  }

  const handleReply = async () => {
    if (!replyingTo || !replyContent.trim()) return

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: replyingTo.post.id,
          content: replyContent,
          parentId: replyingTo.id,
          authorName: 'Администратор'
        })
      })

      if (res.ok) {
        toast.success('Ответ отправлен')
        setShowReplyDialog(false)
        setReplyingTo(null)
        setReplyContent('')
        fetchComments(activeStatus, pagination.page)
      } else {
        toast.error('Ошибка отправки ответа')
      }
    } catch (error) {
      toast.error('Ошибка отправки ответа')
    }
  }

  const toggleSelectAll = () => {
    if (selectedComments.length === comments.length) {
      setSelectedComments([])
    } else {
      setSelectedComments(comments.map(c => c.id))
    }
  }

  const toggleSelect = (id: string) => {
    setSelectedComments(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  const toggleExpand = (id: string) => {
    setExpandedComments(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  const openDeleteDialog = (comment: Comment) => {
    setCommentToDelete(comment)
    setShowDeleteDialog(true)
  }

  const openReplyDialog = (comment: Comment) => {
    setReplyingTo(comment)
    setReplyContent('')
    setShowReplyDialog(true)
  }

  // Filter comments by search
  const filteredComments = comments.filter(comment => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      comment.content.toLowerCase().includes(query) ||
      (comment.authorName && comment.authorName.toLowerCase().includes(query)) ||
      (comment.authorEmail && comment.authorEmail.toLowerCase().includes(query)) ||
      comment.post.title.toLowerCase().includes(query)
    )
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Комментарии</h1>
          <p className="text-[var(--fg-muted)] text-sm">
            Модерация и управление комментариями
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="border-[var(--border)]"
          onClick={() => fetchComments(activeStatus, pagination.page)}
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Обновить
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <Card 
          className={cn(
            "card-cyber cursor-pointer transition-all",
            activeStatus === 'ALL' && "border-[var(--accent)]"
          )}
          onClick={() => setActiveStatus('ALL')}
        >
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
              <MessageSquare className="h-5 w-5 text-[var(--accent)]" />
            </div>
            <div>
              <p className="text-xl font-bold">{statusCounts.ALL}</p>
              <p className="text-xs text-[var(--fg-muted)]">Всего</p>
            </div>
          </CardContent>
        </Card>
        
        {Object.entries(STATUS_CONFIG).map(([key, config]) => {
          const Icon = config.icon
          const colorMap: Record<string, string> = {
            yellow: 'text-yellow-500',
            green: 'text-green-500',
            red: 'text-red-500',
            gray: 'text-gray-500'
          }
          const bgColorMap: Record<string, string> = {
            yellow: 'bg-yellow-500/10',
            green: 'bg-green-500/10',
            red: 'bg-red-500/10',
            gray: 'bg-gray-500/10'
          }
          
          return (
            <Card 
              key={key}
              className={cn(
                "card-cyber cursor-pointer transition-all",
                activeStatus === key && "border-[var(--accent)]"
              )}
              onClick={() => setActiveStatus(key)}
            >
              <CardContent className="p-4 flex items-center gap-4">
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", bgColorMap[config.color])}>
                  <Icon className={cn("h-5 w-5", colorMap[config.color])} />
                </div>
                <div>
                  <p className="text-xl font-bold">{statusCounts[key as keyof StatusCounts] || 0}</p>
                  <p className="text-xs text-[var(--fg-muted)]">{config.label}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Search and Bulk Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по комментариям..."
            className="pl-10 bg-transparent border-[var(--border)]"
          />
        </div>
        
        {selectedComments.length > 0 && (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-[var(--accent)] text-[var(--accent)]">
              {selectedComments.length} выбрано
            </Badge>
            <Button
              variant="outline"
              size="sm"
              className="border-green-500 text-green-500 hover:bg-green-500/10"
              onClick={() => handleBulkStatusChange('APPROVED')}
            >
              <Check className="h-4 w-4 mr-1" />
              Одобрить
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-red-500 text-red-500 hover:bg-red-500/10"
              onClick={() => handleBulkStatusChange('SPAM')}
            >
              <AlertTriangle className="h-4 w-4 mr-1" />
              Спам
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-[var(--border)]"
              onClick={() => setSelectedComments([])}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Comments List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent)]" />
        </div>
      ) : filteredComments.length === 0 ? (
        <Card className="card-cyber">
          <CardContent className="py-16 text-center">
            <MessageCircle className="h-20 w-20 mx-auto text-[var(--fg-muted)] opacity-30 mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery ? 'Ничего не найдено' : 'Нет комментариев'}
            </h3>
            <p className="text-[var(--fg-muted)]">
              {searchQuery 
                ? 'Попробуйте изменить поисковый запрос'
                : activeStatus === 'PENDING' 
                  ? 'Все комментарии проверены'
                  : 'В этой категории пусто'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {/* Select All */}
          <div className="flex items-center gap-3 px-4 py-2 bg-[var(--bg-secondary)] rounded-lg">
            <input
              type="checkbox"
              checked={selectedComments.length === comments.length && comments.length > 0}
              onChange={toggleSelectAll}
              className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)]"
            />
            <span className="text-sm text-[var(--fg-muted)]">Выбрать все</span>
          </div>

          {filteredComments.map((comment) => {
            const isExpanded = expandedComments.includes(comment.id)
            const isSelected = selectedComments.includes(comment.id)
            
            return (
              <Card 
                key={comment.id} 
                className={cn(
                  "card-cyber group transition-all",
                  isSelected && "border-[var(--accent)] bg-[var(--accent)]/5"
                )}
              >
                <CardContent className="p-5">
                  {/* Comment Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3">
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(comment.id)}
                        className="mt-1 w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)]"
                      />
                      
                      {/* Avatar */}
                      <div className="relative">
                        {comment.authorAvatar ? (
                          <Image
                            src={comment.authorAvatar}
                            alt={comment.authorName || ''}
                            width={44}
                            height={44}
                            className="rounded-full border-2 border-[var(--border)]"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-[var(--accent)]/10 flex items-center justify-center border border-[var(--border)]">
                            <User className="h-5 w-5 text-[var(--accent)]" />
                          </div>
                        )}
                        {comment.author?.id && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[var(--accent)] flex items-center justify-center">
                            <Check className="h-2.5 w-2.5 text-white" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">
                            {comment.author?.name || comment.authorName || 'Аноним'}
                          </span>
                          {comment.author?.id && (
                            <Badge variant="outline" className="text-xs border-[var(--accent)] text-[var(--accent)]">
                              Автор
                            </Badge>
                          )}
                          <Badge variant="outline" className={cn("text-xs", STATUS_COLORS[comment.status as keyof typeof STATUS_COLORS])}>
                            {STATUS_CONFIG[comment.status as keyof typeof STATUS_CONFIG]?.label || comment.status}
                          </Badge>
                          {comment.isEdited && (
                            <Badge variant="outline" className="text-xs border-[var(--border)] text-[var(--fg-muted)]">
                              <Edit className="h-3 w-3 mr-1" />
                              Изменён
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-3 text-xs text-[var(--fg-muted)] mt-1 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {timeAgo(comment.createdAt)}
                          </span>
                          {comment.authorEmail && (
                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {comment.authorEmail}
                            </span>
                          )}
                          {comment.ipAddress && (
                            <span className="flex items-center gap-1">
                              <Hash className="h-3 w-3" />
                              {comment.ipAddress}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Comment Content */}
                  <div className="ml-7 pl-7 border-l-2 border-[var(--border)]">
                    <div className={cn(
                      "text-sm leading-relaxed whitespace-pre-wrap bg-[var(--bg-secondary)] p-4 rounded-lg border border-[var(--border)]",
                      !isExpanded && "line-clamp-3"
                    )}>
                      {comment.content}
                    </div>
                    
                    {comment.content.length > 200 && (
                      <button
                        onClick={() => toggleExpand(comment.id)}
                        className="text-xs text-[var(--accent)] mt-2 flex items-center gap-1"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="h-3 w-3" />
                            Свернуть
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3 w-3" />
                            Показать полностью
                          </>
                        )}
                      </button>
                    )}

                    {/* Post Reference */}
                    <div className="flex items-center gap-2 mt-3 text-sm">
                      <FileText className="h-4 w-4 text-[var(--fg-muted)]" />
                      <Link 
                        href={`/post/${comment.post.slug}#comment-${comment.id}`}
                        target="_blank"
                        className="text-[var(--accent)] hover:underline truncate"
                      >
                        {comment.post.title}
                      </Link>
                      <ExternalLink className="h-3 w-3 text-[var(--fg-muted)] shrink-0" />
                    </div>

                    {/* Likes */}
                    {comment.likeCount > 0 && (
                      <div className="flex items-center gap-1 mt-2 text-xs text-[var(--fg-muted)]">
                        <ThumbsUp className="h-3 w-3" />
                        {comment.likeCount} лайков
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-[var(--border)]">
                      {comment.status === 'PENDING' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-green-500 text-green-500 hover:bg-green-500/10"
                            onClick={() => handleStatusChange(comment.id, 'APPROVED')}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Одобрить
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-red-500 text-red-500 hover:bg-red-500/10"
                            onClick={() => handleStatusChange(comment.id, 'SPAM')}
                          >
                            <AlertTriangle className="h-4 w-4 mr-1" />
                            Спам
                          </Button>
                        </>
                      )}

                      {comment.status === 'APPROVED' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-[var(--border)] text-[var(--fg-muted)]"
                            onClick={() => handleStatusChange(comment.id, 'TRASH')}
                          >
                            <Archive className="h-4 w-4 mr-1" />
                            В корзину
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-[var(--border)] text-[var(--fg-muted)]"
                            onClick={() => handleStatusChange(comment.id, 'SPAM')}
                          >
                            <AlertTriangle className="h-4 w-4 mr-1" />
                            Спам
                          </Button>
                        </>
                      )}

                      {comment.status === 'SPAM' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-green-500 text-green-500 hover:bg-green-500/10"
                          onClick={() => handleStatusChange(comment.id, 'APPROVED')}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Не спам
                        </Button>
                      )}

                      {comment.status === 'TRASH' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-green-500 text-green-500 hover:bg-green-500/10"
                            onClick={() => handleStatusChange(comment.id, 'APPROVED')}
                          >
                            <RefreshCw className="h-4 w-4 mr-1" />
                            Восстановить
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-red-500 text-red-500 hover:bg-red-500/10"
                            onClick={() => openDeleteDialog(comment)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Удалить навсегда
                          </Button>
                        </>
                      )}

                      {/* Reply */}
                      {comment.status === 'APPROVED' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-[var(--border)] text-[var(--fg-muted)]"
                          onClick={() => openReplyDialog(comment)}
                        >
                          <Reply className="h-4 w-4 mr-1" />
                          Ответить
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page === 1}
            onClick={() => fetchComments(activeStatus, pagination.page - 1)}
            className="border-[var(--border)]"
          >
            Назад
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
              const pageNum = i + 1
              return (
                <Button
                  key={pageNum}
                  variant={pagination.page === pageNum ? 'default' : 'outline'}
                  size="sm"
                  className={cn(
                    "h-8 w-8 p-0",
                    pagination.page === pageNum 
                      ? "bg-[var(--accent)] text-[var(--bg)]" 
                      : "border-[var(--border)]"
                  )}
                  onClick={() => fetchComments(activeStatus, pageNum)}
                >
                  {pageNum}
                </Button>
              )
            })}
            {pagination.totalPages > 5 && (
              <span className="text-[var(--fg-muted)] px-2">...</span>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page === pagination.totalPages}
            onClick={() => fetchComments(activeStatus, pagination.page + 1)}
            className="border-[var(--border)]"
          >
            Далее
          </Button>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[var(--bg)] border-[var(--border)]">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-500" />
              Удалить комментарий?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Это действие <span className="text-red-400">нельзя отменить</span>. 
              Комментарий будет удалён безвозвратно.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[var(--border)]">Отмена</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Удалить навсегда
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reply Dialog */}
      <AlertDialog open={showReplyDialog} onOpenChange={setShowReplyDialog}>
        <AlertDialogContent className="bg-[var(--bg)] border-[var(--border)] max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Reply className="h-5 w-5 text-[var(--accent)]" />
              Ответ на комментарий
            </AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              <div className="mt-2 p-3 bg-[var(--bg-secondary)] rounded-lg border border-[var(--border)] text-sm">
                <p className="text-xs text-[var(--fg-muted)] mb-1">
                  {replyingTo?.authorName || 'Аноним'}:
                </p>
                <p className="line-clamp-2">{replyingTo?.content}</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          <div className="py-4">
            <Textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder="Ваш ответ..."
              className="bg-transparent border-[var(--border)] min-h-[100px] resize-none"
            />
          </div>
          
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[var(--border)]">Отмена</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReply}
              disabled={!replyContent.trim()}
              className="btn-cyber"
            >
              <Send className="h-4 w-4 mr-2" />
              Отправить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// Send icon component
function Send({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  )
}
