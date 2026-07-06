'use client';

import React, { useState } from 'react';
import {
    Star,
    MapPin,
    Clock,
    DollarSign,
    Eye,
    Heart,
    MessageCircle,
    Award,
    Briefcase,
    User,
    Mail,
    Phone,
    ExternalLink,
    CheckCircle,
    Code,
    Palette,
    Database,
    Cloud,
    Smartphone,
    Globe,
    Edit,
    Trash2,
    ArrowLeft
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import ChatButton from './ChatButton';

interface PortfolioSkill {
    uuid: string;
    name: string;
    category: string;
}

interface PortfolioLanguage {
    uuid: string;
    name: string;
    proficiency: string;
}

interface PortfolioProject {
    uuid: string;
    title: string;
    category: string;
    description: string;
    image?: string;
    project_url?: string;
    completion_date?: string;
}

interface PortfolioReview {
    uuid: string;
    client: {
        user_name: string;
    };
    rating: number;
    comment: string;
    created_at: string;
}

interface PortfolioCertification {
    uuid: string;
    name: string;
    organization: string;
    issue_date: string;
    expiry_date?: string | null;
    certificate_url?: string;
}

interface PortfolioData {
  uuid: string;
  user: {
    id: number;
    uuid: string;
    email: string;
    user_name: string;
    profile: { profile_picture?: string | undefined; bio?: string | undefined; skills?: string[] | undefined; hourly_rate?: number | undefined; created_at: string; updated_at: string; } | undefined
  };
  title: string;
  location: string;
  response_time: string;
  is_online: boolean;
  verified: boolean;
  member_since: string;
//   completed_projects: number;
  view_count: number;
  links: string;
  skills: PortfolioSkill[];
  languages: PortfolioLanguage[];
  projects: PortfolioProject[];
  reviews: PortfolioReview[];
  certifications: PortfolioCertification[];
  average_rating: number;
  total_reviews: number;
}

interface TabButtonProps {
    id: string;
    label: string;
    isActive: boolean;
    onClick: (id: string) => void;
}

interface SkillBadgeProps {
    skill: PortfolioSkill;
}

interface StarRatingProps {
    rating: number;
    size?: number;
}

interface PortfolioDisplayProps {
    portfolio: PortfolioData;
    isOwner?: boolean;
    showBackButton?: boolean;
    onEdit?: () => void;
    onDelete?: () => void;
    onChat?:number;
}

const PortfolioDisplay: React.FC<PortfolioDisplayProps> = ({
    portfolio,
    isOwner = false,
    showBackButton = false,
    onEdit,
    onDelete,
    onChat
}) => {
    const [activeTab, setActiveTab] = useState('overview');
    const { theme, mounted } = useTheme();
    
    // Debug logging

    const router = useRouter();

    if (!mounted) return null;

    const getSkillIcon = (category: string) => {
        switch (category.toLowerCase()) {
            case 'frontend':
                return <Code className="w-4 h-4" />;
            case 'backend':
                return <Database className="w-4 h-4" />;
            case 'design':
                return <Palette className="w-4 h-4" />;
            case 'database':
                return <Database className="w-4 h-4" />;
            case 'cloud':
                return <Cloud className="w-4 h-4" />;
            case 'mobile':
                return <Smartphone className="w-4 h-4" />;
            default:
                return <Globe className="w-4 h-4" />;
        }
    };

    const TabButton: React.FC<TabButtonProps> = ({
        id,
        label,
        isActive,
        onClick
    }) => (
        <button
            onClick={() => onClick(id)}
            className={cn(
                'px-6 py-3 font-medium transition-all duration-200 border-b-2 my-1',
                mounted && theme === 'dark'
                    ? isActive
                        ? 'text-white border-gray-600'
                        : 'text-gray-400 border-transparent hover:text-white hover:border-gray-600'
                    : isActive
                    ? 'text-black border-gray-200 bg-white rounded-2xl'
                    : 'text-gray-600 border-transparent hover:text-black hover:border-gray-300'
            )}
        >
            {label}
        </button>
    );

    const SkillBadge: React.FC<SkillBadgeProps> = ({ skill }) => (
        <div
            className={cn(
                'group flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-200',
                mounted && theme === 'dark'
                    ? 'bg-neutral-900 border-gray-600 hover:bg-white hover:text-black'
                    : 'bg-white border-gray-200 hover:bg-[#fef7f1] hover:text-black'
            )}
        >
            <div
                className={cn(
                    'p-1 rounded',
                    mounted && theme === 'dark'
                        ? 'text-white group-hover:text-black'
                        : 'text-black group-hover:text-black'
                )}
            >
                {getSkillIcon(skill.category)}
            </div>
            <div>
                <div
                    className={cn(
                        'text-sm font-medium',
                        mounted && theme === 'dark'
                            ? 'text-white group-hover:text-black'
                            : 'text-black group-hover:text-black'
                    )}
                >
                    {skill.name}
                </div>
                <div
                    className={cn(
                        'text-xs',
                        mounted && theme === 'dark'
                            ? 'text-gray-400 group-hover:text-black'
                            : 'text-gray-600 group-hover:text-gray-900'
                    )}
                >
                    {skill.category}
                </div>
            </div>
        </div>
    );

    const StarRating: React.FC<StarRatingProps> = ({ rating, size = 16 }) => (
        <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    size={size}
                    className={cn(
                        i < Math.floor(rating)
                            ? 'text-yellow-400 fill-current'
                            : mounted && theme === 'dark'
                            ? 'text-gray-600'
                            : 'text-gray-300'
                    )}
                />
            ))}
            <span
                className={cn(
                    'ml-1 text-sm',
                    mounted && theme === 'dark'
                        ? 'text-gray-400'
                        : 'text-gray-600'
                )}
            >
                {rating}
            </span>
        </div>
    );

    return (
        <div
            className={cn(
                'min-h-screen w-full flex flex-col pt-28',
                mounted && theme === 'dark' ? 'bg-black' : 'bg-gray-100'
            )}
        >
            {/* Back Button */}
            {showBackButton && (
                <div className="mb-6 px-8">
                    <Button
                        variant="ghost"
                        onClick={() => router.back()}
                        className="flex items-center gap-2"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                    </Button>
                </div>
            )}

            {/* Profile Header */}
            <div className="flex justify-center">
            <section
                className={cn(
                    'border-b py-8 mx-28 rounded-2xl max-w-7xl flex-grow',
                    mounted && theme === 'dark'
                        ? 'bg-neutral-900 border border-gray-600'
                        : 'bg-white border border-gray-200'
                )}
            >
                <div className="max-w-6xl mx-auto px-6">
                    <div className="flex flex-col justify-between md:flex-row gap-8">
                        {/* Profile Info */}
                        <div className="flex items-start gap-6">
                            <div className="relative">
                                <User
                                    size={70}
                                    className={
                                        mounted && theme === 'dark'
                                            ? 'text-white'
                                            : 'text-black'
                                    }
                                />
                                {portfolio.is_online && (
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-600"></div>
                                )}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h2
                                        className={cn(
                                            'text-2xl font-bold',
                                            mounted && theme === 'dark'
                                                ? 'text-white'
                                                : 'text-black'
                                        )}
                                    >
                                        {portfolio.title}
                                    </h2>
                                    {portfolio.verified && (
                                        <CheckCircle className="w-5 h-5 text-green-500" />
                                    )}
                                </div>
                                <p
                                    className={cn(
                                        'text-lg mb-3',
                                        mounted && theme === 'dark'
                                            ? 'text-gray-300'
                                            : 'text-gray-600'
                                    )}
                                >
                                    by {portfolio.user.user_name}
                                </p>
                                {portfolio.user.email && (
                                    <p
                                        className={cn(
                                            'text-sm mb-3',
                                            mounted && theme === 'dark'
                                                ? 'text-gray-400'
                                                : 'text-gray-500'
                                        )}
                                    >
                                        {portfolio.user.email}
                                    </p>
                                )}
                                <div className="flex items-center gap-6 text-sm">
                                    <div className="flex items-center gap-2">
                                        <MapPin
                                            className={cn(
                                                'w-4 h-4',
                                                mounted && theme === 'dark'
                                                    ? 'text-gray-400'
                                                    : 'text-gray-500'
                                            )}
                                        />
                                        <span
                                            className={cn(
                                                mounted && theme === 'dark'
                                                    ? 'text-gray-400'
                                                    : 'text-gray-500'
                                            )}
                                        >
                                            {portfolio.location || 'Remote'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock
                                            className={cn(
                                                'w-4 h-4',
                                                mounted && theme === 'dark'
                                                    ? 'text-gray-400'
                                                    : 'text-gray-500'
                                            )}
                                        />
                                        <span
                                            className={cn(
                                                mounted && theme === 'dark'
                                                    ? 'text-gray-400'
                                                    : 'text-gray-500'
                                            )}
                                        >
                                            Responds in {portfolio.response_time || '24 hours'}
                                        </span>
                                    </div>
                                    {portfolio.links && (
                                        <div className="flex items-center gap-2">
                                            <ExternalLink
                                                className={cn(
                                                    'w-4 h-4',
                                                    mounted && theme === 'dark'
                                                        ? 'text-gray-400'
                                                        : 'text-gray-500'
                                                )}
                                            />
                                            <a
                                                href={portfolio.links}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={cn(
                                                    'hover:underline transition-colors',
                                                    mounted && theme === 'dark'
                                                        ? 'text-gray-400 hover:text-cyan-400'
                                                        : 'text-gray-500 hover:text-cyan-600'
                                                )}
                                            >
                                                Links
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="flex gap-8">
                            <div className="text-center">
                                <div className="flex items-center justify-center mb-2">
                                    <StarRating rating={portfolio.average_rating} size={18} />
                                </div>
                                <p
                                    className={cn(
                                        'text-sm',
                                        mounted && theme === 'dark'
                                            ? 'text-gray-400'
                                            : 'text-gray-600'
                                    )}
                                >
                                    {portfolio.total_reviews || 0} reviews
                                </p>
                            </div>
                            {/* <div className="text-center">
                                <div className="flex items-center justify-center mb-2">
                                    <Eye className="w-5 h-5 text-cyan-500" />
                                </div>
                                <p
                                    className={cn(
                                        'text-sm',
                                        mounted && theme === 'dark'
                                            ? 'text-gray-400'
                                            : 'text-gray-600'
                                    )}
                                >
                                    {portfolio.view_count || 0} views
                                </p>
                            </div> */}
                            <div className="text-center">
                                <div className="flex items-center justify-center mb-2">
                                    <Award className="w-5 h-5 text-green-500" />
                                </div>
                                <p
                                    className={cn(
                                        'text-sm',
                                        mounted && theme === 'dark'
                                            ? 'text-gray-400'
                                            : 'text-gray-600'
                                    )}
                                >
                                    Member since {new Date(portfolio.member_since).toLocaleDateString('en-US', { 
                                        year: 'numeric', 
                                        month: 'short' 
                                    })}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-7 mt-8">
                        {isOwner ? (
                            <>
                                {onEdit && (
                                    <Button 
                                        onClick={onEdit} 
                                        className="bg-gradient-to-r from-cyan-500 to-cyan-500 hover:from-cyan-600 hover:to-cyan-600 text-white font-medium"
                                    >
                                        <Edit className="w-4 h-4 mr-2" />
                                        Edit Portfolio
                                    </Button>
                                )}
                                {onDelete && (
                                    <Button
                                        onClick={onDelete}
                                        variant="destructive"
                                    >
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        Delete Portfolio
                                    </Button>
                                )}
                            </>
                        ) : (
                            <>
                                {onChat && (
                                    <ChatButton
                                        userId={onChat}
                                        size="sm"
                                        variant="secondary"
                                        className={`${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
                                    />
                                )}
                                <div className="text-center">
                                    <div
                                        className={cn(
                                            'text-2xl font-bold mb-1',
                                            mounted && theme === 'dark'
                                                ? 'text-white'
                                                : 'text-black'
                                        )}
                                    >
                                        {portfolio.projects.length}
                                    </div>
                                    <p
                                        className={cn(
                                            'text-sm',
                                            mounted && theme === 'dark'
                                                ? 'text-gray-400'
                                                : 'text-gray-600'
                                        )}
                                    >
                                        Projects completed
                                    </p>
                                </div>
                                <div className="text-center">
                                    <div className="flex items-center text-2xl font-bold text-cyan-500 mb-1">
                                        <DollarSign className="w-5 h-5" />
                                        {Number(portfolio.user.profile?.hourly_rate || 0).toFixed(2)}
                                    </div>
                                    <p
                                        className={cn(
                                            'text-sm',
                                            mounted && theme === 'dark'
                                                ? 'text-gray-400'
                                                : 'text-gray-600'
                                        )}
                                    >
                                        Per hour
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </section>
            </div>

            {/* Navigation Tabs */}
            <section
                className={cn(
                    'border-b',
                    mounted && theme === 'dark'
                        ? 'border-gray-600 bg-black'
                        : 'border-gray-200 bg-gray-100'
                )}
            >
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex space-x-8">
                        <TabButton
                            id="overview"
                            label="Overview"
                            isActive={activeTab === 'overview'}
                            onClick={setActiveTab}
                        />
                        <TabButton
                            id="projects"
                            label="Projects"
                            isActive={activeTab === 'projects'}
                            onClick={setActiveTab}
                        />
                        <TabButton
                            id="reviews"
                            label="Reviews"
                            isActive={activeTab === 'reviews'}
                            onClick={setActiveTab}
                        />
                        <TabButton
                            id="certifications"
                            label="Certifications"
                            isActive={activeTab === 'certifications'}
                            onClick={setActiveTab}
                        />
                    </div>
                </div>
            </section>
            

            {/* Content */}
            <section className="py-16 px-6 w-full">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        {activeTab === 'overview' && (
                            <div className="space-y-6">
                                {/* About */}
                                {portfolio.user.profile?.bio && (
                                    <div
                                        className={cn(
                                            'rounded-2xl p-6 transition-transform duration-200 hover:scale-105 hover:shadow-2xl',
                                            mounted && theme === 'dark'
                                                ? 'bg-neutral-900 border border-gray-600'
                                                : 'bg-white border border-gray-200'
                                        )}
                                    >
                                        <h3
                                            className={cn(
                                                'text-xl font-semibold mb-4',
                                                mounted && theme === 'dark'
                                                    ? 'text-white'
                                                    : 'text-black'
                                            )}
                                        >
                                            About
                                        </h3>
                                        <p
                                            className={cn(
                                                'leading-relaxed',
                                                mounted && theme === 'dark'
                                                    ? 'text-gray-300'
                                                    : 'text-gray-700'
                                            )}
                                        >
                                            {portfolio.user.profile?.bio}
                                        </p>
                                    </div>
                                )}

                                {/* Skills */}
                                {portfolio.skills && portfolio.skills.length > 0 && (
                                    <div
                                        className={cn(
                                            'rounded-2xl p-6 transition-transform duration-200 hover:scale-105 hover:shadow-2xl',
                                            mounted && theme === 'dark'
                                                ? 'bg-neutral-900 border border-gray-600'
                                                : 'bg-white border border-gray-200'
                                        )}
                                    >
                                        <h3
                                            className={cn(
                                                'text-xl font-semibold mb-6',
                                                mounted && theme === 'dark'
                                                    ? 'text-white'
                                                    : 'text-black'
                                            )}
                                        >
                                            Skills & Expertise
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {portfolio.skills.map((skill) => (
                                                <SkillBadge key={skill.uuid} skill={skill} />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Languages */}
                                {portfolio.languages && portfolio.languages.length > 0 && (
                                    <div
                                        className={cn(
                                            'rounded-2xl p-6 transition-transform duration-200 hover:scale-105 hover:shadow-2xl',
                                            mounted && theme === 'dark'
                                                ? 'bg-neutral-900 border border-gray-600'
                                                : 'bg-white border border-gray-200'
                                        )}
                                    >
                                        <h3
                                            className={cn(
                                                'text-xl font-semibold mb-4',
                                                mounted && theme === 'dark'
                                                    ? 'text-white'
                                                    : 'text-black'
                                            )}
                                        >
                                            Languages
                                        </h3>
                                        <div className="space-y-3">
                                            {portfolio.languages.map((lang) => (
                                                <div
                                                    key={lang.uuid}
                                                    className="flex justify-between items-center"
                                                >
                                                    <span
                                                        className={cn(
                                                            'font-medium',
                                                            mounted && theme === 'dark'
                                                                ? 'text-white'
                                                                : 'text-black'
                                                        )}
                                                    >
                                                        {lang.name}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'text-sm',
                                                            mounted && theme === 'dark'
                                                                ? 'text-gray-400'
                                                                : 'text-gray-600'
                                                        )}
                                                    >
                                                        {lang.proficiency}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'projects' && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h2
                                        className={cn(
                                            'text-xl font-semibold',
                                            mounted && theme === 'dark'
                                                ? 'text-white'
                                                : 'text-black'
                                        )}
                                    >
                                        Portfolio
                                    </h2>
                                    <span
                                        className={cn(
                                            mounted && theme === 'dark'
                                                ? 'text-gray-400'
                                                : 'text-gray-600'
                                        )}
                                    >
                                        {portfolio.projects?.length || 0} projects
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {portfolio.projects && portfolio.projects.length > 0 ? (
                                        portfolio.projects.map(project => (
                                            <div
                                                key={project.uuid}
                                                className={cn(
                                                    'rounded-2xl overflow-hidden transition-all duration-200 hover:scale-105 hover:shadow-2xl',
                                                    mounted && theme === 'dark'
                                                        ? 'bg-neutral-900 border border-gray-600 hover:border-gray-600'
                                                        : 'bg-white border border-gray-200 hover:border-gray-300'
                                                )}
                                            >
                                                {project.image && (
                                                    <img
                                                        src={project.image}
                                                        alt={project.title}
                                                        className="w-full h-40 object-cover"
                                                    />
                                                )}
                                                <div className="p-5">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h3
                                                            className={cn(
                                                                'font-semibold text-lg',
                                                                mounted && theme === 'dark'
                                                                    ? 'text-white'
                                                                    : 'text-black'
                                                            )}
                                                        >
                                                            {project.title}
                                                        </h3>
                                                        {project.project_url && (
                                                            <ExternalLink
                                                                className={cn(
                                                                    'w-4 h-4 cursor-pointer transition-colors',
                                                                    mounted && theme === 'dark'
                                                                        ? 'text-gray-500 hover:text-gray-300'
                                                                        : 'text-gray-400 hover:text-gray-600'
                                                                )}
                                                                onClick={() => window.open(project.project_url, '_blank')}
                                                            />
                                                        )}
                                                    </div>
                                                    <p className="text-cyan-500 text-sm mb-2">
                                                        {project.category}
                                                    </p>
                                                    <p
                                                        className={cn(
                                                            'text-sm mb-3',
                                                            mounted && theme === 'dark'
                                                                ? 'text-gray-300'
                                                                : 'text-gray-700'
                                                        )}
                                                    >
                                                        {project.description}
                                                    </p>
                                                    {/* Technologies section removed as per backend changes */}
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span
                                                            className={cn(
                                                                mounted && theme === 'dark'
                                                                    ? 'text-gray-400'
                                                                    : 'text-gray-500'
                                                            )}
                                                        >
                                                            {project.completion_date ? 
                                                                `Completed: ${new Date(project.completion_date).toLocaleDateString()}` : 
                                                                'In Progress'
                                                            }
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="col-span-full text-center py-12">
                                            <p className={mounted && theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}>
                                                No projects added yet
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'reviews' && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h2
                                        className={cn(
                                            'text-xl font-semibold',
                                            mounted && theme === 'dark'
                                                ? 'text-white'
                                                : 'text-black'
                                        )}
                                    >
                                        Client Reviews
                                    </h2>
                                    <div className="flex items-center gap-2">
                                        <StarRating rating={portfolio.average_rating} size={18} />
                                        <span
                                            className={cn(
                                                mounted && theme === 'dark'
                                                    ? 'text-gray-400'
                                                    : 'text-gray-600'
                                            )}
                                        >
                                            ({portfolio.total_reviews} reviews)
                                        </span>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    {portfolio.reviews && portfolio.reviews.length > 0 ? (
                                        portfolio.reviews.map(review => (
                                            <div
                                                key={review.uuid}
                                                className={cn(
                                                    'rounded-2xl p-5 transition-transform duration-200 hover:scale-105 hover:shadow-2xl',
                                                    mounted && theme === 'dark'
                                                        ? 'bg-neutral-900 border border-gray-600'
                                                        : 'bg-white border border-gray-200'
                                                )}
                                            >
                                                <div className="flex items-start gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                                                        <User className="w-5 h-5 text-gray-500" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <div>
                                                                <h4
                                                                    className={cn(
                                                                        'font-medium',
                                                                        mounted && theme === 'dark'
                                                                            ? 'text-white'
                                                                            : 'text-black'
                                                                    )}
                                                                >
                                                                    {review.client.user_name}
                                                                </h4>
                                                            </div>
                                                            <div className="text-right">
                                                                <StarRating rating={review.rating} size={14} />
                                                                <p
                                                                    className={cn(
                                                                        'text-sm mt-1',
                                                                        mounted && theme === 'dark'
                                                                            ? 'text-gray-500'
                                                                            : 'text-gray-500'
                                                                    )}
                                                                >
                                                                    {new Date(review.created_at).toLocaleDateString()}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <p
                                                            className={cn(
                                                                mounted && theme === 'dark'
                                                                    ? 'text-gray-300'
                                                                    : 'text-gray-700'
                                                            )}
                                                        >
                                                            {review.comment}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-12">
                                            <p className={mounted && theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}>
                                                No reviews yet
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'certifications' && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h2
                                        className={cn(
                                            'text-xl font-semibold',
                                            mounted && theme === 'dark'
                                                ? 'text-white'
                                                : 'text-black'
                                        )}
                                    >
                                        Certifications
                                    </h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {portfolio.certifications && portfolio.certifications.length > 0 ? (
                                        portfolio.certifications.map(cert => (
                                            <div
                                                key={cert.uuid}
                                                className={cn(
                                                    'rounded-2xl p-5 transition-transform duration-200 hover:scale-105 hover:shadow-2xl',
                                                    mounted && theme === 'dark'
                                                        ? 'bg-neutral-900 border border-gray-600'
                                                        : 'bg-white border border-gray-200'
                                                )}
                                            >
                                                <div className="flex items-start justify-between mb-3">
                                                    <div>
                                                        <h3
                                                            className={cn(
                                                                'font-semibold text-lg mb-1',
                                                                mounted && theme === 'dark'
                                                                    ? 'text-white'
                                                                    : 'text-black'
                                                            )}
                                                        >
                                                            {cert.name}
                                                        </h3>
                                                        <p
                                                            className={cn(
                                                                'text-sm',
                                                                mounted && theme === 'dark'
                                                                    ? 'text-gray-100'
                                                                    : 'text-gray-600'
                                                            )}
                                                        >
                                                            {cert.organization}
                                                        </p>
                                                    </div>
                                                    {cert.certificate_url && (
                                                        <ExternalLink
                                                            className={cn(
                                                                'w-4 h-4 cursor-pointer transition-colors',
                                                                mounted && theme === 'dark'
                                                                    ? 'text-gray-400 hover:text-gray-300'
                                                                    : 'text-gray-500 hover:text-gray-600'
                                                            )}
                                                            onClick={() => window.open(cert.certificate_url, '_blank')}
                                                        />
                                                    )}
                                                </div>
                                                <div className={cn("space-y-2 text-sm",
                                                    mounted && theme=='dark'
                                                    ? 'text-gray-300'
                                                    : 'text-gray-600'
                                                )}>
                                                    <div className="flex justify-between">
                                                        <span>Issued:</span>
                                                        <span>{new Date(cert.issue_date).toLocaleDateString()}</span>
                                                    </div>
                                                    {cert.expiry_date && (
                                                        <div className="flex justify-between">
                                                            <span>Expires:</span>
                                                            <span>{new Date(cert.expiry_date).toLocaleDateString()}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="col-span-full text-center py-12">
                                            <p className={mounted && theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}>
                                                No certifications added yet
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">

                        {/* Contact Info */}
                        {portfolio.links && (
                            <div
                                className={cn(
                                    'rounded-2xl p-5 transition-transform duration-200 hover:scale-105 hover:shadow-2xl',
                                    mounted && theme === 'dark'
                                        ? 'bg-neutral-900 border border-gray-600'
                                        : 'bg-white border border-gray-200'
                                )}
                            >
                                <h3
                                    className={cn(
                                        'font-semibold mb-4',
                                        mounted && theme === 'dark'
                                            ? 'text-white'
                                            : 'text-black'
                                    )}
                                >
                                    Links
                                </h3>
                                <div className="space-y-3">
                                    {portfolio.links.split('\n').map((link, index) => (
                                        <a
                                            key={index}
                                            href={link.trim()}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={cn(
                                                'flex items-center gap-3 text-sm hover:text-cyan-500 transition-colors',
                                                mounted && theme === 'dark'
                                                    ? 'text-gray-400'
                                                    : 'text-gray-600'
                                            )}
                                        >
                                            <ExternalLink className="w-4 h-4" />
                                            <span className="truncate">{link.trim()}</span>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default PortfolioDisplay; 