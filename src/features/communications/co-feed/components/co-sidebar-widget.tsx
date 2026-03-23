import { Award, Cake, Calendar, ListIcon, PartyPopper, Search, X } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { CustomAvatar } from '~/components/customs/cus-avatar'
import { CustomButton } from '~/components/customs/cus-button'
import { RadioGroup, RadioGroupItem } from '~/shadcn/radio-group'
import { cn } from '~/utils/cns'
import { topicApi } from '../../co-defines/co-define-topics/co-define-topic.api'

// Mock Upcoming Events Data
const UPCOMING_EVENTS = [
    {
        id: 1,
        type: 'birthday',
        name: 'Nguyễn Văn A',
        avatar: 'https://i.pravatar.cc/150?img=1',
        date: '15/12/2024',
        daysLeft: 7,
        message: 'Sinh nhật sắp tới'
    },
    {
        id: 2,
        type: 'anniversary',
        name: 'Trần Thị B',
        avatar: 'https://i.pravatar.cc/150?img=5',
        date: '20/12/2024',
        daysLeft: 12,
        message: '2 năm làm việc tại công ty'
    },
    {
        id: 3,
        type: 'birthday',
        name: 'Lê Văn C',
        avatar: 'https://i.pravatar.cc/150?img=3',
        date: '18/12/2024',
        daysLeft: 10,
        message: 'Sinh nhật sắp tới'
    }
]

interface SidebarWidgetProps {
    keyword: string
    onKeywordChange: (keyword: string) => void
    selectedTopicId?: number
    onTopicClick: (topicId?: number) => void
}

export function SidebarWidget({ keyword, onKeywordChange, selectedTopicId, onTopicClick }: SidebarWidgetProps) {
    // Fetch topics from API
    const { data: topics } = useQuery({
        queryKey: ['topics-active'],
        queryFn: () => topicApi.getAll(true) // Only get active topics
    })

    // Transform topics to options
    const topicOptions =
        topics?.map((topic) => ({
            value: topic.id,
            label: topic.tpName
        })) || []
    // Check if any filter is active
    const hasActiveFilter = keyword.trim() !== '' || selectedTopicId !== undefined

    const handleClearFilters = () => {
        onKeywordChange('')
        onTopicClick(undefined)
    }

    // Get icon and color based on event type
    const getEventIcon = (type: string) => {
        switch (type) {
            case 'birthday':
                return {
                    icon: Cake,
                    bgColor: 'bg-pink-100 dark:bg-pink-900/30',
                    iconColor: 'text-pink-600 dark:text-pink-400'
                }
            case 'anniversary':
                return {
                    icon: Award,
                    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
                    iconColor: 'text-blue-600 dark:text-blue-400'
                }
            default:
                return {
                    icon: Calendar,
                    bgColor: 'bg-gray-100 dark:bg-gray-900/30',
                    iconColor: 'text-gray-600 dark:text-gray-400'
                }
        }
    }

    return (
        <div className='flex flex-col gap-4'>
            {/* Search & Topics Widget */}
            <div className='bg-white dark:bg-gray-800 rounded p-4 border border-gray-100 dark:border-gray-700'>
                <div className='flex items-center gap-2 mb-3 text-gray-500 font-bold uppercase text-sm border-b pb-3'>
                    <Search className='w-4 h-4' />
                    <span>BỘ LỌC</span>
                </div>
                <div className='relative mb-4'>
                    <input
                        type='text'
                        placeholder='Tìm kiếm bài viết...'
                        value={keyword}
                        onChange={(e) => onKeywordChange(e.target.value)}
                        className='w-full bg-gray-100 dark:bg-gray-700 border-none rounded-lg py-2 pl-10 pr-4 text-sm focus:ring-1 focus:ring-gray-200 outline-none'
                    />
                    <Search className='absolute left-3 top-2.5 w-4 h-4 text-gray-400' />
                </div>

                <div className='flex flex-col gap-2'>
                    {/* All Topics Option - Keep as button with icon */}
                    <button
                        onClick={() => onTopicClick(undefined)}
                        className={cn(
                            'flex items-center gap-3 px-2 py-1 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-md group transition-colors text-left',
                            selectedTopicId === undefined && 'bg-blue-50 dark:bg-blue-900/20'
                        )}
                    >
                        <ListIcon className={`w-4 h-4 ${selectedTopicId === undefined ? 'text-blue-600' : 'text-gray-400'}`} />
                        <span
                            className={cn(
                                'text-sm font-medium text-gray-700 dark:text-gray-200 group-hover:text-blue-600',
                                selectedTopicId === undefined && 'text-blue-600 font-bold'
                            )}
                        >
                            Tất cả chủ đề
                        </span>
                    </button>

                    {/* Radio Group for Topics */}
                    <RadioGroup
                        value={selectedTopicId?.toString() || ''}
                        onValueChange={(value) => onTopicClick(value ? Number(value) : undefined)}
                        className='gap-2'
                    >
                        {topicOptions.map((topic) => (
                            <div
                                key={topic.value}
                                className={cn(
                                    'flex items-center gap-3 px-2 py-1   hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-md group transition-colors cursor-pointer',
                                    selectedTopicId === topic.value && 'bg-blue-50 dark:bg-blue-900/20'
                                )}
                                onClick={() => onTopicClick(topic.value)}
                            >
                                <RadioGroupItem value={topic.value.toString()} id={`topic-${topic.value}`} />
                                <label
                                    htmlFor={`topic-${topic.value}`}
                                    className={cn(
                                        'text-sm font-medium text-gray-700 dark:text-gray-200 group-hover:text-blue-600 cursor-pointer flex-1',
                                        selectedTopicId === topic.value && 'text-blue-600 font-bold'
                                    )}
                                >
                                    {topic.label}
                                </label>
                            </div>
                        ))}
                    </RadioGroup>

                    {/* Clear Filters Button - Show when any filter is active */}
                    {hasActiveFilter && (
                        <CustomButton
                            size='sm'
                            mode='soft'
                            color='error'
                            onClick={handleClearFilters}
                            className='mt-2 w-full gap-2'
                        >
                            <X className='w-4 h-4' />
                            Xóa bộ lọc
                        </CustomButton>
                    )}
                </div>
            </div>

            {/* Upcoming Events Widget */}
            {/* <div className='bg-white dark:bg-gray-800 rounded p-4 border border-gray-100 dark:border-gray-700'>
                <div className='flex items-center gap-2 mb-3 text-gray-600 font-bold uppercase text-sm border-b pb-3'>
                    <PartyPopper className='w-4 h-4' />
                    <span>SỰ KIỆN SẮP TỚI</span>
                </div>
                <div className='flex flex-col gap-4 items-center justify-center'>
                    <img src='https://cdn-icons-gif.flaticon.com/15401/15401450.gif' alt='' className='w-1/2 object-contain' />
                    <p className='text-gray-500 text-sm'>Không có sự kiện sắp tới</p>
                </div>
            </div> */}
        </div>
    )
}
