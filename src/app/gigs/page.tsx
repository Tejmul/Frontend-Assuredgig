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

const projectTypes = [
    'All Types',
    'Fixed',
    'Hourly'
];

const statusOptions = [
    'All Status',
    'Open',
    'Closed'
];

const difficultyOptions = [
    'All Difficulties',
    'Beginner',
    'Intermediate',
    'Expert'
];

const locationOptions = [
    'All Locations',
    'Remote',
    'On-site',
    'Hybrid'
];

const budgetRanges = [
    { label: 'All Budgets', min: 0, max: Infinity },
    { label: 'Under $100', min: 0, max: 100 },
    { label: '$100 - $500', min: 100, max: 500 },
    { label: '$500 - $1000', min: 500, max: 1000 },
    { label: '$1000 - $5000', min: 1000, max: 5000 },
    { label: 'Over $5000', min: 5000, max: Infinity }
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

export default function GigsPage() {
    const [searchText, setSearchText] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All Categories');
    const [selectedProjectType, setSelectedProjectType] = useState('All Types');
    const [selectedStatus, setSelectedStatus] = useState('All Status');
    const [selectedBudgetRange, setSelectedBudgetRange] = useState('All Budgets');
    const [selectedDifficulty, setSelectedDifficulty] = useState('All Difficulties');
    const [selectedLocation, setSelectedLocation] = useState('All Locations');
    const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
    const [showFilters, setShowFilters] = useState(false);
    const [gigs, setGigs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useRouter();
    const {theme, mounted} = useTheme();

    // Fetch gigs from API (retryable)
    const fetchGigs = useCallback(async () => {
        try {
            setError('');
            setLoading(true);
            const response = await axiosInstance.get('/client/get-all-gigs/');
            setGigs(response.data.gigs || []);
        } catch (err: any) {
            const msg = err.response?.data?.error
                || (!err.response ? 'Network issue — couldn’t reach the server. Please try again.' : 'Failed to load gigs');
            setError(msg);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchGigs();
    }, [fetchGigs]);

    // Filter gigs based on search and filters
    const filteredGigs = useMemo(() => {
        return gigs.filter(gig => {
            // Search text filter
            const searchLower = searchText.toLowerCase();
            const matchesSearch = !searchText || 
                gig.title?.toLowerCase().includes(searchLower) ||
                gig.description?.toLowerCase().includes(searchLower) ||
                gig.client_name?.toLowerCase().includes(searchLower) ||
                (Array.isArray(gig.skills_required) && 
                 gig.skills_required.some((skill: string) => 
                     skill.toLowerCase().includes(searchLower)
                 )) ||
                (typeof gig.skills_required === 'string' && 
                 gig.skills_required.toLowerCase().includes(searchLower));

            // Category filter
            const matchesCategory = selectedCategory === 'All Categories' || 
                                  gig.category === selectedCategory;

            // Project type filter
            const matchesProjectType = selectedProjectType === 'All Types' || 
                                     gig.project_type === selectedProjectType.toLowerCase();

            // Status filter
            const matchesStatus = selectedStatus === 'All Status' || 
                                gig.status === selectedStatus.toLowerCase();

            // Budget range filter
            const budgetRange = budgetRanges.find(range => range.label === selectedBudgetRange);
            const matchesBudget = !budgetRange || 
                                (gig.budget >= budgetRange.min && gig.budget <= budgetRange.max);

            // Difficulty filter
            const matchesDifficulty = selectedDifficulty === 'All Difficulties' || 
                                    gig.difficulty === selectedDifficulty.toLowerCase();

            // Location filter
            const matchesLocation = selectedLocation === 'All Locations' || 
                                  (gig.location && gig.location.toLowerCase().includes(selectedLocation.toLowerCase()));

            // Skills filter
            const matchesSkills = selectedSkills.length === 0 || 
                                (Array.isArray(gig.skills_required) && 
                                 selectedSkills.some(skill => 
                                     gig.skills_required.includes(skill)
                                 )) ||
                                (typeof gig.skills_required === 'string' && 
                                 selectedSkills.some(skill => 
                                     gig.skills_required.includes(skill)
                                 ));

            return matchesSearch && matchesCategory && matchesProjectType && 
                   matchesStatus && matchesBudget && matchesDifficulty && matchesLocation && matchesSkills;
        });
    }, [gigs, searchText, selectedCategory, selectedProjectType, selectedStatus, 
        selectedBudgetRange, selectedDifficulty, selectedLocation, selectedSkills]);

    const toggleSkill = (skill: string) => {
        setSelectedSkills(prev =>
            prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
        );
    };

    const clearAllFilters = () => {
        setSearchText('');
        setSelectedCategory('All Categories');
        setSelectedProjectType('All Types');
        setSelectedStatus('All Status');
        setSelectedBudgetRange('All Budgets');
        setSelectedDifficulty('All Difficulties');
        setSelectedLocation('All Locations');
        setSelectedSkills([]);
    };

    const getActiveFiltersCount = () => {
        let count = 0;
        if (searchText) count++;
        if (selectedCategory !== 'All Categories') count++;
        if (selectedProjectType !== 'All Types') count++;
        if (selectedStatus !== 'All Status') count++;
        if (selectedBudgetRange !== 'All Budgets') count++;
        if (selectedDifficulty !== 'All Difficulties') count++;
        if (selectedLocation !== 'All Locations') count++;
        if (selectedSkills.length > 0) count += selectedSkills.length;
        return count;
    };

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
                        Loading gigs…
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
                        <h3 className={`text-lg font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Couldn’t load gigs</h3>
                        <p className={`mt-2 text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>{error}</p>
                        <Button
                            onClick={() => fetchGigs()}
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
                                    Freelance Opportunity
                                </span>
                            </h1>
                            <p
                                className={
                                    theme === 'light'
                                        ? 'text-lg sm:text-xl text-black max-w-2xl mx-auto mb-8'
                                        : 'text-lg sm:text-xl text-white max-w-2xl mx-auto mb-8'
                                }
                            >
                                Browse through our curated list of high-quality
                                gigs and find the perfect match for your skills.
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
                                            placeholder="Search gigs by title, description, skills, or client..."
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
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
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

                                        {/* Project Type Filter */}
                                        <div>
                                            <label className={`block text-sm font-medium mb-2 ${
                                                theme === 'light' ? 'text-black' : 'text-white'
                                            }`}>
                                                Project Type
                                            </label>
                                            <Select
                                                value={selectedProjectType}
                                                onValueChange={setSelectedProjectType}
                                            >
                                                <SelectTrigger
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200 text-black'
                                                            : 'bg-black border-gray-500 text-gray-400'
                                                    }
                                                >
                                                    <SelectValue placeholder="Select type" />
                                                </SelectTrigger>
                                                <SelectContent
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200'
                                                            : 'bg-black text-gray-400'
                                                    }
                                                >
                                                    {projectTypes.map(type => (
                                                        <SelectItem
                                                            key={type}
                                                            value={type}
                                                        >
                                                            {type}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Status Filter */}
                                        <div>
                                            <label className={`block text-sm font-medium mb-2 ${
                                                theme === 'light' ? 'text-black' : 'text-white'
                                            }`}>
                                                Status
                                            </label>
                                            <Select
                                                value={selectedStatus}
                                                onValueChange={setSelectedStatus}
                                            >
                                                <SelectTrigger
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200 text-black'
                                                            : 'bg-black border-gray-500 text-gray-400'
                                                    }
                                                >
                                                    <SelectValue placeholder="Select status" />
                                                </SelectTrigger>
                                                <SelectContent
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200'
                                                            : 'bg-black text-gray-400'
                                                    }
                                                >
                                                    {statusOptions.map(status => (
                                                        <SelectItem
                                                            key={status}
                                                            value={status}
                                                        >
                                                            {status}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Budget Range Filter */}
                                        <div>
                                            <label className={`block text-sm font-medium mb-2 ${
                                                theme === 'light' ? 'text-black' : 'text-white'
                                            }`}>
                                                Budget Range
                                            </label>
                                            <Select
                                                value={selectedBudgetRange}
                                                onValueChange={setSelectedBudgetRange}
                                            >
                                                <SelectTrigger
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200 text-black'
                                                            : 'bg-black border-gray-500 text-gray-400'
                                                    }
                                                >
                                                    <SelectValue placeholder="Select budget" />
                                                </SelectTrigger>
                                                <SelectContent
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200'
                                                            : 'bg-black text-gray-400'
                                                    }
                                                >
                                                    {budgetRanges.map(range => (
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

                                        {/* Difficulty Filter */}
                                        <div>
                                            <label className={`block text-sm font-medium mb-2 ${
                                                theme === 'light' ? 'text-black' : 'text-white'
                                            }`}>
                                                Difficulty
                                            </label>
                                            <Select
                                                value={selectedDifficulty}
                                                onValueChange={setSelectedDifficulty}
                                            >
                                                <SelectTrigger
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200 text-black'
                                                            : 'bg-black border-gray-500 text-gray-400'
                                                    }
                                                >
                                                    <SelectValue placeholder="Select difficulty" />
                                                </SelectTrigger>
                                                <SelectContent
                                                    className={
                                                        theme === 'light'
                                                            ? 'bg-white border-gray-200'
                                                            : 'bg-black text-gray-400'
                                                    }
                                                >
                                                    {difficultyOptions.map(difficulty => (
                                                        <SelectItem
                                                            key={difficulty}
                                                            value={difficulty}
                                                        >
                                                            {difficulty}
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
                                                    {locationOptions.map(location => (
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
                                    </div>

                                    {/* Skills Filter */}
                                    <div>
                                        <label className={`block text-sm font-medium mb-3 ${
                                            theme === 'light' ? 'text-black' : 'text-white'
                                        }`}>
                                            Skills Required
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
                                Showing {filteredGigs.length} of {gigs.length} gigs
                                {getActiveFiltersCount() > 0 && ` (filtered)`}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Gigs Grid */}
                <section className="py-8 px-6 w-full mt-4">
                    <div className="max-w-7xl mx-auto">
                        {filteredGigs.length === 0 ? (
                            <div className={`text-center py-12 ${
                                theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                            }`}>
                                <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                <h3 className="text-lg font-semibold mb-2">No gigs found</h3>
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
                                {filteredGigs.map((gig, index) => (
                                    <motion.div
                                        key={gig.uuid || index}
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
                                                src="https://images.unsplash.com/photo-1672307974995-cd253f7f7eeb?q=70&w=800&auto=format&fit=crop"
                                                alt={gig.title}
                                                loading="lazy"
                                                decoding="async"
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
                                                {gig.title}
                                            </h2>
                                            <span
                                                className={
                                                    theme === 'light'
                                                        ? 'text-sm font-semibold text-black'
                                                        : 'text-sm font-semibold text-white'
                                                }
                                            >
                                                ${gig.budget}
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
                                                <MapPin className="inline w-4 h-4 mr-1" />
                                                {gig.location || 'Remote'}
                                            </span>
                                            <span
                                                className={
                                                    theme === 'light'
                                                        ? 'text-xs text-black'
                                                        : 'text-xs text-white'
                                                }
                                            >
                                                <Clock className="inline w-4 h-4 mr-1" />
                                                {gig.project_type}
                                            </span>
                                            <span
                                                className={
                                                    theme === 'light'
                                                        ? 'text-xs text-black'
                                                        : 'text-xs text-white'
                                                }
                                            >
                                                Client: {gig.client_name}
                                            </span>
                                            {gig.client_email && (
                                                <span
                                                    className={
                                                        theme === 'light'
                                                            ? 'text-xs text-gray-500'
                                                            : 'text-xs text-gray-400'
                                                    }
                                                >
                                                    {gig.client_email}
                                                </span>
                                            )}
                                        </div>
                                        
                                        {/* Difficulty and Featured Badge */}
                                        <div className="flex items-center gap-2 mb-2">
                                            {gig.difficulty && (
                                                <span
                                                    className={`text-xs px-2 py-1 rounded-full font-semibold ${
                                                        gig.difficulty === 'beginner' 
                                                            ? 'bg-green-500/10 text-green-400' 
                                                            : gig.difficulty === 'intermediate'
                                                            ? 'bg-yellow-500/10 text-yellow-400'
                                                            : 'bg-red-500/10 text-red-400'
                                                    }`}
                                                >
                                                    {gig.difficulty.charAt(0).toUpperCase() + gig.difficulty.slice(1)}
                                                </span>
                                            )}
                                            {gig.featured && (
                                                <span className="text-xs px-2 py-1 rounded-full font-semibold bg-cyan-500/10 text-cyan-400 flex items-center gap-1">
                                                    <Sparkles className="w-3 h-3" />
                                                    Featured
                                                </span>
                                            )}
                                        </div>
                                        {gig.category && (
                                            <div className="flex items-center gap-2 mb-2">
                                                <span
                                                    className={
                                                        theme === 'light'
                                                            ? 'text-xs text-black'
                                                            : 'text-xs text-white'
                                                    }
                                                >
                                                    <Tag className="inline w-4 h-4 mr-1" />
                                                    {gig.category}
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
                                            {gig.description}
                                        </p>
                                        {gig.skills_required && (
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {Array.isArray(gig.skills_required) ? 
                                                    gig.skills_required.map((skill: string, skillIndex: number) => (
                                                        <span
                                                            key={skillIndex}
                                                            className={
                                                                theme === 'light'
                                                                    ? 'px-2 py-1 rounded-full text-xs font-medium bg-black text-white transition-transform duration-150 hover:scale-110'
                                                                    : 'px-2 py-1 rounded-full text-xs font-medium bg-white text-black transition-transform duration-150 hover:scale-110'
                                                            }
                                                        >
                                                            {skill}
                                                        </span>
                                                    ))
                                                    : 
                                                    <span
                                                        className={
                                                            theme === 'light'
                                                                ? 'px-2 py-1 rounded-full text-xs font-medium bg-black text-white transition-transform duration-150 hover:scale-110'
                                                                : 'px-2 py-1 rounded-full text-xs font-medium bg-white text-black transition-transform duration-150 hover:scale-110'
                                                        }
                                                    >
                                                        {gig.skills_required}
                                                    </span>
                                                }
                                            </div>
                                        )}
                                        <div className="flex items-center justify-between mt-4">
                                            <span
                                                className={`text-xs px-2 py-1 rounded-full font-semibold ${
                                                    gig.status === 'open' 
                                                        ? 'bg-green-500/10 text-green-400' 
                                                        : 'bg-red-500/10 text-red-400'
                                                }`}
                                            >
                                                {gig.status}
                                            </span>
                                            <Button
                                                className={
                                                    theme === 'light'
                                                        ? 'bg-black text-white transition-transform duration-200 hover:scale-105 hover:shadow-lg'
                                                        : 'bg-white text-black transition-transform duration-200 hover:scale-105 hover:shadow-lg'
                                                }
                                                onClick={() => navigate.push(`/gigs/${gig.uuid}`)}
                                            >
                                                View Details
                                            </Button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* Load More Section */}
                {filteredGigs.length > 0 && (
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
                                Load More Gigs
                            </Button>
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}
