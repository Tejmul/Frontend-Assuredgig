'use client';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
    Search,
    Filter,
    Tag,
    MapPin,
    Clock,
    DollarSign,
    Sparkles,
    X,
    SlidersHorizontal,
    Star,
    Users,
    Eye,
    Loader2,
    AlertCircle,
    RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import Navbar from '@/components/layout/Navbar';
import axiosInstance from '@/lib/axios';

const categories = [
    'All Categories',
    'Web Development',
    'Mobile Development',
    'Design',
    'Writing',
    'Marketing',
    'Data Science',
    'AI & Machine Learning',
    'Animation',
    'Video Editing'
];

const locations = [
    'All Locations',
    'Remote',
    'United States',
    'United Kingdom',
    'Canada',
    'Australia',
    'Germany',
    'France',
    'India',
    'Brazil'
];

const experienceLevels = [
    'All Levels',
    'Beginner',
    'Intermediate',
    'Expert'
];

const hourlyRateRanges = [
    { label: 'All Rates', min: 0, max: Infinity },
    { label: 'Under $25', min: 0, max: 25 },
    { label: '$25 - $50', min: 25, max: 50 },
    { label: '$50 - $100', min: 50, max: 100 },
    { label: '$100 - $200', min: 100, max: 200 },
    { label: 'Over $200', min: 200, max: Infinity }
];

const popularSkills = [
    'React',
    'TypeScript',
    'Node.js',
    'Python',
    'Django',
    'AWS',
    'UI/UX',
    'Figma',
    'Adobe XD',
    'SEO',
    'Data Analysis',
    'Machine Learning',
    'JavaScript',
    'Vue.js',
    'Angular',
    'PHP',
    'Laravel',
    'WordPress',
    'Shopify',
    'Flutter',
    'React Native',
    'Swift',
    'Kotlin',
    'Java',
    'C#',
    'Unity',
    'Blender',
    'After Effects',
    'Premiere Pro',
    'Content Writing',
    'Copywriting',
    'Social Media',
    'Email Marketing',
    'Google Ads',
    'Facebook Ads'
];

interface Portfolio {
    uuid: string;
    user: {
        id: number;
        uuid: string;
        email: string;
        user_name: string;
        profile: {
            bio: string;
            hourly_rate: string | number;
        };
    };
    title: string;
    location: string;
    response_time: string;
    verified: boolean;
    is_online: boolean;
    completed_projects: number;
    view_count: number;
    average_rating: number;
    total_reviews: number;
    skills: Array<{
        name: string;
        category: string;
    }>;
    projects?: Array<{
        uuid: string;
        title: string;
        category: string;
        description: string;
        image?: string;
        project_url?: string;
        completion_date?: string;
    }>;
    certifications?: Array<{
        uuid: string;
        name: string;
        organization: string;
        issue_date: string;
        expiry_date?: string;
        certificate_url?: string;
    }>;
}

export default function PortfoliosPage() {
    const [searchText, setSearchText] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All Categories');
    const [selectedLocation, setSelectedLocation] = useState('All Locations');
    const [selectedExperienceLevel, setSelectedExperienceLevel] = useState('All Levels');
    const [selectedHourlyRateRange, setSelectedHourlyRateRange] = useState('All Rates');
    const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
    const [showFilters, setShowFilters] = useState(false);
    const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useRouter();
    const {theme, mounted} = useTheme();

    // Fetch portfolios from API (retryable)
    const fetchPortfolios = useCallback(async () => {
        try {
            setError('');
            setLoading(true);
            const response = await axiosInstance.get('/portfolio/');
            setPortfolios(response.data.results?.portfolios || []);
        } catch (err: any) {
            const msg = err.response?.data?.error
                || (!err.response ? 'Network issue — couldn’t reach the server. Please try again.' : 'Failed to load portfolios');
            setError(msg);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPortfolios();
    }, [fetchPortfolios]);

    // Filter portfolios based on search and filters
    const filteredPortfolios = useMemo(() => {

        
        return portfolios.filter(portfolio => {
            // Search text filter
            const searchLower = searchText.toLowerCase();
            const matchesSearch = !searchText || 
                portfolio.title?.toLowerCase().includes(searchLower) ||
                portfolio.user.profile?.bio?.toLowerCase().includes(searchLower) ||
                portfolio.user.user_name?.toLowerCase().includes(searchLower) ||
                (Array.isArray(portfolio.skills) && 
                 portfolio.skills.some((skill) => 
                     skill.name.toLowerCase().includes(searchLower)
                 ));

            // Category filter - handle empty skills array
            const matchesCategory = selectedCategory === 'All Categories' || 
                                  (Array.isArray(portfolio.skills) && portfolio.skills.length > 0 &&
                                   portfolio.skills.some(skill => skill.category === selectedCategory));

            // Location filter
            const matchesLocation = selectedLocation === 'All Locations' || 
                                  portfolio.location === selectedLocation;

            // Experience level filter (based on hourly rate)
            const hourlyRate = Number(portfolio.user.profile?.hourly_rate) || 0;
            const matchesExperienceLevel = selectedExperienceLevel === 'All Levels' || 
                (selectedExperienceLevel === 'Beginner' && hourlyRate < 50) ||
                (selectedExperienceLevel === 'Intermediate' && hourlyRate >= 50 && hourlyRate < 100) ||
                (selectedExperienceLevel === 'Expert' && hourlyRate >= 100);

            // Hourly rate range filter
            const rateRange = hourlyRateRanges.find(range => range.label === selectedHourlyRateRange);
            const matchesRate = !rateRange || 
                              (hourlyRate >= rateRange.min && hourlyRate <= rateRange.max);

            // Skills filter
            const matchesSkills = selectedSkills.length === 0 || 
                                (Array.isArray(portfolio.skills) && 
                                 selectedSkills.some(skill => 
                                     portfolio.skills.some(s => s.name === skill)
                                 ));

            const result = matchesSearch && matchesCategory && matchesLocation && 
                   matchesExperienceLevel && matchesRate && matchesSkills;
            

            
            return result;
        });
    }, [portfolios, searchText, selectedCategory, selectedLocation, selectedExperienceLevel, 
        selectedHourlyRateRange, selectedSkills]);

    const toggleSkill = useCallback((skill: string) => {
        setSelectedSkills(prev =>
            prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
        );
    }, []);

    const clearAllFilters = useCallback(() => {
        setSearchText('');
        setSelectedCategory('All Categories');
        setSelectedLocation('All Locations');
        setSelectedExperienceLevel('All Levels');
        setSelectedHourlyRateRange('All Rates');
        setSelectedSkills([]);
    }, []);

    const getActiveFiltersCount = useCallback(() => {
        let count = 0;
        if (searchText) count++;
        if (selectedCategory !== 'All Categories') count++;
        if (selectedLocation !== 'All Locations') count++;
        if (selectedExperienceLevel !== 'All Levels') count++;
        if (selectedHourlyRateRange !== 'All Rates') count++;
        if (selectedSkills.length > 0) count += selectedSkills.length;
        return count;
    }, [searchText, selectedCategory, selectedLocation, selectedExperienceLevel, selectedHourlyRateRange, selectedSkills]);

    const handlePortfolioClick = useCallback((portfolioId: string) => {
        navigate.push(`/portfolios/${portfolioId}`);
    }, [navigate]);

    if(!mounted){
      return null;
    }



    // Loading state
    if (loading) {
        return (
            <>
                <Navbar />
                <div className={`min-h-screen w-full ${theme === 'light' ? 'bg-gray-100' : 'bg-black'} flex flex-col items-center justify-center gap-3`}>
                    <Loader2 className={`h-8 w-8 animate-spin ${theme === 'light' ? 'text-cyan-600' : 'text-cyan-400'}`} />
                    <div className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                        Loading portfolios…
                    </div>
                </div>
            </>
        );
    }

    // Error state
    if (error) {
        return (
            <>
                <Navbar />
                <div className={`min-h-screen w-full ${theme === 'light' ? 'bg-gray-100' : 'bg-black'} flex items-center justify-center px-4`}>
                    <div className="ag-card rounded-2xl p-8 max-w-md w-full text-center">
                        <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${theme === 'light' ? 'bg-red-50' : 'bg-red-500/10'}`}>
                            <AlertCircle className={theme === 'light' ? 'h-6 w-6 text-red-500' : 'h-6 w-6 text-red-400'} />
                        </div>
                        <h3 className={`text-lg font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Couldn’t load portfolios</h3>
                        <p className={`mt-2 text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>{error}</p>
                        <Button
                            onClick={() => fetchPortfolios()}
                            className="mt-6 bg-gradient-to-r from-cyan-400 to-cyan-500 text-white hover:from-cyan-500 hover:to-cyan-600"
                        >
                            <RefreshCw className="h-4 w-4 mr-2" /> Try again
                        </Button>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div
                className={
                    theme === 'light'
                        ? 'min-h-screen w-full bg-gray-100 flex flex-col'
                        : 'min-h-screen w-full bg-black flex flex-col'
                }
            >
                <section className="relative w-full">
                    {/* Background Effects */}
                    <div className="absolute inset-0 pointer-events-none">
                        <div
                            className={
                                theme === 'light'
                                    ? 'w-full h-full bg-gray-100'
                                    : 'w-full h-full bg-black'
                            }
                        />
                    </div>
                    <div className="relative max-w-7xl mx-auto px-6 pt-24 pb-6">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="text-center pt-5"
                        >
                            <h1
                                className={`text-4xl sm:text-5xl md:text-6xl font-bold mb-6 ${
                                    theme === 'dark'
                                        ? 'text-white'
                                        : 'text-black'
                                }`}
                            >
                                Find Your Next{' '}
                                <span className="text-black dark:text-white">
                                    Freelance Talent
                                </span>
                            </h1>
                            <p
                                className={
                                    theme === 'light'
                                        ? 'text-lg sm:text-xl text-black max-w-2xl mx-auto mb-8'
                                        : 'text-lg sm:text-xl text-white max-w-2xl mx-auto mb-8'
                                }
                            >
                                Browse through our curated list of talented freelancers and find the perfect match for your project.
                            </p>
                        </motion.div>
                    </div>
                </section>

                {/* Search and Filter Section */}
                <section className="pt-4 px-6 w-full">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex flex-col gap-4">
                            {/* Search Bar */}
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="flex-1">
                                    <div className="relative">
                                        <Search
                                            className={
                                                theme === 'light'
                                                    ? 'absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500'
                                                    : 'absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400'
                                            }
                                        />
                                        <Input
                                            value={searchText}
                                            onChange={e => setSearchText(e.target.value)}
                                            placeholder="Search portfolios by title, skills, or freelancer name..."
                                            className={`pl-10 ${
                                                theme === 'light'
                                                    ? 'bg-white border-gray-200 text-black'
                                                    : 'bg-black border-2 border-gray-500 text-white'
                                            } placeholder:text-gray-400 focus:ring-2 focus:ring-black dark:focus:ring-white`}
                                        />
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <Button
                                        onClick={() => setShowFilters(!showFilters)}
                                        variant="secondary"
                                        className={
                                            theme === 'light'
                                                ? 'border-gray-200 text-black hover:bg-black hover:text-white transition-transform duration-200 hover:scale-105 bg-white'
                                                : 'border-gray-500 text-gray-400 hover:bg-white hover:text-black transition-transform duration-200 hover:scale-105'
                                        }
                                    >
                                        <SlidersHorizontal className="w-4 h-4 mr-2" />
                                        Filters {getActiveFiltersCount() > 0 && `(${getActiveFiltersCount()})`}
                                    </Button>
                                    {getActiveFiltersCount() > 0 && (
                                        <Button
                                            onClick={clearAllFilters}
                                            variant="secondary"
                                            className={
                                                theme === 'light'
                                                    ? 'border-red-200 text-red-600 hover:bg-red-50'
                                                    : 'border-red-500 text-red-400 hover:bg-red-900/20'
                                            }
                                        >
                                            <X className="w-4 h-4 mr-2" />
                                            Clear
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {/* Advanced Filters */}
                            {showFilters && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className={`p-6 rounded-lg border ${
                                        theme === 'light'
                                            ? 'bg-white border-gray-200'
                                            : 'bg-neutral-800 border-gray-700'
                                    }`}
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                        {/* Category Filter */}
                                        <div>
                                            <label className={`block text-sm font-medium mb-2 ${
                                                theme === 'light' ? 'text-black' : 'text-white'
                                            }`}>
                                                Category
                                            </label>
                                            <Select
                                                value={selectedCategory}
                                                onValueChange={setSelectedCategory}
                                            >
                                                <SelectTrigger
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200 text-black'
                                                            : 'bg-black border-gray-500 text-gray-400'
                                                    }
                                                >
                                                    <SelectValue placeholder="Select category" />
                                                </SelectTrigger>
                                                <SelectContent
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200'
                                                            : 'bg-black text-gray-400'
                                                    }
                                                >
                                                    {categories.map(category => (
                                                        <SelectItem
                                                            key={category}
                                                            value={category}
                                                        >
                                                            {category}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Location Filter */}
                                        <div>
                                            <label className={`block text-sm font-medium mb-2 ${
                                                theme === 'light' ? 'text-black' : 'text-white'
                                            }`}>
                                                Location
                                            </label>
                                            <Select
                                                value={selectedLocation}
                                                onValueChange={setSelectedLocation}
                                            >
                                                <SelectTrigger
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200 text-black'
                                                            : 'bg-black border-gray-500 text-gray-400'
                                                    }
                                                >
                                                    <SelectValue placeholder="Select location" />
                                                </SelectTrigger>
                                                <SelectContent
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200'
                                                            : 'bg-black text-gray-400'
                                                    }
                                                >
                                                    {locations.map(location => (
                                                        <SelectItem
                                                            key={location}
                                                            value={location}
                                                        >
                                                            {location}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Experience Level Filter */}
                                        <div>
                                            <label className={`block text-sm font-medium mb-2 ${
                                                theme === 'light' ? 'text-black' : 'text-white'
                                            }`}>
                                                Experience Level
                                            </label>
                                            <Select
                                                value={selectedExperienceLevel}
                                                onValueChange={setSelectedExperienceLevel}
                                            >
                                                <SelectTrigger
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200 text-black'
                                                            : 'bg-black border-gray-500 text-gray-400'
                                                    }
                                                >
                                                    <SelectValue placeholder="Select level" />
                                                </SelectTrigger>
                                                <SelectContent
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200'
                                                            : 'bg-black text-gray-400'
                                                    }
                                                >
                                                    {experienceLevels.map(level => (
                                                        <SelectItem
                                                            key={level}
                                                            value={level}
                                                        >
                                                            {level}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Hourly Rate Range Filter */}
                                        <div>
                                            <label className={`block text-sm font-medium mb-2 ${
                                                theme === 'light' ? 'text-black' : 'text-white'
                                            }`}>
                                                Hourly Rate
                                            </label>
                                            <Select
                                                value={selectedHourlyRateRange}
                                                onValueChange={setSelectedHourlyRateRange}
                                            >
                                                <SelectTrigger
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200 text-black'
                                                            : 'bg-black border-gray-500 text-gray-400'
                                                    }
                                                >
                                                    <SelectValue placeholder="Select rate" />
                                                </SelectTrigger>
                                                <SelectContent
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200'
                                                            : 'bg-black text-gray-400'
                                                    }
                                                >
                                                    {hourlyRateRanges.map(range => (
                                                        <SelectItem
                                                            key={range.label}
                                                            value={range.label}
                                                        >
                                                            {range.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    {/* Skills Filter */}
                                    <div>
                                        <label className={`block text-sm font-medium mb-3 ${
                                            theme === 'light' ? 'text-black' : 'text-white'
                                        }`}>
                                            Skills
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {popularSkills.map(skill => (
                                                <button
                                                    key={skill}
                                                    onClick={() => toggleSkill(skill)}
                                                    className={`px-3 py-1 rounded-full text-sm transition-all duration-200 ${
                                                        selectedSkills.includes(skill)
                                                            ? theme === 'light'
                                                                ? 'bg-black text-white'
                                                                : 'bg-white text-black'
                                                            : theme === 'light'
                                                                ? 'bg-gray-100 text-black hover:bg-gray-200'
                                                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                                    }`}
                                                >
                                                    {skill}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Results Count */}
                            <div className={`text-sm ${
                                theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                                Showing {filteredPortfolios.length} of {portfolios.length} portfolios
                                {getActiveFiltersCount() > 0 && ` (filtered)`}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Portfolios Grid */}
                <section className="py-8 px-6 w-full mt-4">
                    <div className="max-w-7xl mx-auto">
                        {filteredPortfolios.length === 0 ? (
                            <div className={`text-center py-12 ${
                                theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                                <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                <h3 className="text-lg font-semibold mb-2">No portfolios found</h3>
                                <p>Try adjusting your search criteria or filters</p>
                                <Button
                                    onClick={clearAllFilters}
                                    className="mt-4"
                                    variant="secondary"
                                >
                                    Clear all filters
                                </Button>
                            </div>
                        ) : (
                            <div className="grid md:grid-cols-2 gap-8">
                                {filteredPortfolios.map((portfolio, index) => (
                                    <motion.div
                                        key={portfolio.uuid || index}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        transition={{
                                            duration: 0.5,
                                            delay: index * 0.1
                                        }}
                                        viewport={{ once: true }}
                                        className={
                                            theme === 'light'
                                                ? 'bg-white border border-gray-200 rounded-2xl p-6 flex flex-col gap-4 transition-transform duration-200 hover:scale-105 hover:shadow-2xl'
                                                : 'bg-neutral-800 border border-black rounded-2xl p-6 flex flex-col gap-4 transition-transform duration-200 hover:scale-105 hover:shadow-2xl'
                                        }
                                    >
                                        <div className="overflow-hidden rounded-xl mb-4 border border-gray-200 dark:border-gray-500">
                                            <img
                                                src="https://images.unsplash.com/photo-1672307974995-cd253f7f7eeb?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                                alt={portfolio.title}
                                                className="w-full h-40 object-cover transition-transform duration-300 hover:scale-110"
                                            />
                                        </div>
                                        <div className="flex items-center justify-between mb-2">
                                            <h2
                                                className={
                                                    theme === 'light'
                                                        ? 'text-xl font-bold text-black'
                                                        : 'text-xl font-bold text-white'
                                                }
                                            >
                                                {portfolio.title}
                                            </h2>
                                            <span
                                                className={
                                                    theme === 'light'
                                                        ? 'text-sm font-semibold text-black'
                                                        : 'text-sm font-semibold text-white'
                                                }
                                            >
                                                ${portfolio.user.profile?.hourly_rate || 0}/hr
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <span
                                                className={
                                                    theme === 'light'
                                                        ? 'text-xs text-black'
                                                        : 'text-xs text-white'
                                                }
                                            >
                                                <Users className="inline w-4 h-4 mr-1" />
                                                {portfolio.user.user_name}
                                            </span>
                                            <span
                                                className={
                                                    theme === 'light'
                                                        ? 'text-xs text-black'
                                                        : 'text-xs text-white'
                                                }
                                            >
                                                <MapPin className="inline w-4 h-4 mr-1" />
                                                {portfolio.location || 'Remote'}
                                            </span>
                                            <span
                                                className={
                                                    theme === 'light'
                                                        ? 'text-xs text-black'
                                                        : 'text-xs text-white'
                                                }
                                            >
                                                <Clock className="inline w-4 h-4 mr-1" />
                                                {portfolio.response_time}
                                            </span>
                                        </div>
                                        {portfolio.skills && portfolio.skills.length > 0 && (
                                            <div className="flex items-center gap-2 mb-2">
                                                <span
                                                    className={
                                                        theme === 'light'
                                                            ? 'text-xs text-black'
                                                            : 'text-xs text-white'
                                                    }
                                                >
                                                    <Tag className="inline w-4 h-4 mr-1" />
                                                    {portfolio.skills[0]?.category || 'General'}
                                                </span>
                                            </div>
                                        )}
                                        <p
                                            className={
                                                theme === 'light'
                                                    ? 'text-black'
                                                    : 'text-white'
                                            }
                                        >
                                            {portfolio.user.profile?.bio || 'No bio available'}
                                        </p>
                                        {portfolio.skills && portfolio.skills.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {portfolio.skills.slice(0, 4).map((skill, skillIndex) => (
                                                    <span
                                                        key={skillIndex}
                                                        className={
                                                            theme === 'light'
                                                                ? 'px-2 py-1 rounded-full text-xs font-medium bg-black text-white transition-transform duration-150 hover:scale-110'
                                                                : 'px-2 py-1 rounded-full text-xs font-medium bg-white text-black transition-transform duration-150 hover:scale-110'
                                                        }
                                                    >
                                                        {skill.name}
                                                    </span>
                                                ))}
                                                {portfolio.skills.length > 4 && (
                                                    <span
                                                        className={
                                                            theme === 'light'
                                                                ? 'px-2 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-700'
                                                                : 'px-2 py-1 rounded-full text-xs font-medium bg-gray-600 text-gray-300'
                                                        }
                                                    >
                                                        +{portfolio.skills.length - 4} more
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        <div className="flex items-center justify-between mt-4">
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-1">
                                                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                                    <span className={`text-sm ${
                                                        theme === 'light' ? 'text-black' : 'text-white'
                                                    }`}>
                                                        {portfolio.average_rating?.toFixed(1) || 'N/A'}
                                                    </span>
                                                    <span className={`text-xs ${
                                                        theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                                                    }`}>
                                                        ({portfolio.total_reviews || 0})
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Eye className="w-4 h-4 text-gray-400" />
                                                    <span className={`text-xs ${
                                                        theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                                                    }`}>
                                                        {portfolio.view_count || 0}
                                                    </span>
                                                </div>
                                            </div>
                                            <Button
                                                className={
                                                    theme === 'light'
                                                        ? 'bg-black text-white transition-transform duration-200 hover:scale-105 hover:shadow-lg'
                                                        : 'bg-white text-black transition-transform duration-200 hover:scale-105 hover:shadow-lg'
                                                }
                                                onClick={() => handlePortfolioClick(portfolio.uuid)}
                                            >
                                                View Portfolio
                                            </Button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* Load More Section */}
                {filteredPortfolios.length > 0 && (
                    <section className="py-12 px-6 w-full">
                        <div className="max-w-7xl mx-auto text-center">
                            <Button
                                variant="secondary"
                                className={
                                    theme === 'light'
                                        ? 'border-gray-200 text-white hover:bg-black hover:text-white transition-transform duration-200 hover:scale-105'
                                        : 'border-gray-500 text-white hover:bg-white hover:text-black transition-transform duration-200 hover:scale-105'
                                }
                            >
                                Load More Portfolios
                            </Button>
                        </div>
                    </section>
                )}
            </div>
        </>
    );
} 

