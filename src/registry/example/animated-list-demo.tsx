import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useTheme } from "@/context/ThemeContext";
import { Bell, Search, MessageCircle, CheckCircle, DollarSign } from "lucide-react";

interface AnimatedListDemoProps {
  className?: string;
}

export default function AnimatedListDemo({ className }: AnimatedListDemoProps) {
  const { theme } = useTheme();
  
  const notifications = [
    {
      icon: <Bell className="w-5 h-5" />,
      type: "New Project",
      title: "Web Development Project Posted",
      description: "$500-800 budget • 2 freelancers applied",
      color: "blue",
      time: "2 min ago"
    },
    {
      icon: <Search className="w-5 h-5" />,
      type: "Perfect Match",
      title: "Mobile App Design Opportunity",
      description: "Posted by TechCorp • Matches your skills",
      color: "green",
      time: "5 min ago"
    },
    {
      icon: <MessageCircle className="w-5 h-5" />,
      type: "New Message",
      title: "Message from Sarah",
      description: "Can we discuss the timeline?",
      color: "purple",
      time: "10 min ago"
    },
    {
      icon: <CheckCircle className="w-5 h-5" />,
      type: "Proposal Accepted",
      title: "E-commerce Website Project",
      description: "Congratulations! You got the job",
      color: "emerald",
      time: "1 hour ago"
    },
    {
      icon: <DollarSign className="w-5 h-5" />,
      type: "Payment Released",
      title: "Milestone Completed",
      description: "$650 has been released to your account",
      color: "amber",
      time: "2 hours ago"
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: {
        bg: theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-50',
        border: 'border-blue-200',
        icon: 'text-blue-600',
        accent: theme === 'dark' ? 'bg-blue-600' : 'bg-blue-500'
      },
      green: {
        bg: theme === 'dark' ? 'bg-green-900/30' : 'bg-green-50',
        border: 'border-green-200',
        icon: 'text-green-600',
        accent: theme === 'dark' ? 'bg-green-600' : 'bg-green-500'
      },
      purple: {
        bg: theme === 'dark' ? 'bg-purple-900/30' : 'bg-purple-50',
        border: 'border-purple-200',
        icon: 'text-purple-600',
        accent: theme === 'dark' ? 'bg-purple-600' : 'bg-purple-500'
      },
      emerald: {
        bg: theme === 'dark' ? 'bg-emerald-900/30' : 'bg-emerald-50',
        border: 'border-emerald-200',
        icon: 'text-emerald-600',
        accent: theme === 'dark' ? 'bg-emerald-600' : 'bg-emerald-500'
      },
      amber: {
        bg: theme === 'dark' ? 'bg-amber-900/30' : 'bg-amber-50',
        border: 'border-amber-200',
        icon: 'text-amber-600',
        accent: theme === 'dark' ? 'bg-amber-600' : 'bg-amber-500'
      }
    };
    return colors[color as keyof typeof colors];
  };

  return (
    <div className={cn("space-y-3", className)}>
      {notifications.map((notification, index) => {
        const colorClasses = getColorClasses(notification.color);
        
        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ 
              delay: index * 0.15,
              duration: 0.4,
              ease: "easeOut"
            }}
            whileHover={{ scale: 1.02, y: -2 }}
            className={`
              relative p-4 rounded-xl border-l-4 shadow-sm hover:shadow-md transition-all duration-200
              ${colorClasses.bg} ${colorClasses.border}
              ${theme === 'dark' ? 'bg-opacity-50 backdrop-blur-sm' : ''}
            `}
          >
            {/* Status indicator dot */}
            <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${colorClasses.accent}`} />
            
            <div className="flex items-start gap-3">
              {/* Icon container */}
              <div className={`
                flex-shrink-0 p-2 rounded-lg 
                ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-white/80'}
                ${colorClasses.icon}
              `}>
                {notification.icon}
              </div>
              
              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className={`
                    text-xs font-medium uppercase tracking-wide
                    ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}
                  `}>
                    {notification.type}
                  </span>
                  <span className={`
                    text-xs
                    ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'}
                  `}>
                    {notification.time}
                  </span>
                </div>
                
                <h4 className={`
                  font-semibold text-sm mb-1 truncate
                  ${theme === 'dark' ? 'text-white' : 'text-gray-900'}
                `}>
                  {notification.title}
                </h4>
                
                <p className={`
                  text-xs leading-relaxed
                  ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}
                `}>
                  {notification.description}
                </p>
              </div>
            </div>
            
            {/* Subtle gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-white/5 rounded-xl pointer-events-none" />
          </motion.div>
        );
      })}
    </div>
  );
}