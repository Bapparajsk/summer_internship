import { AntDesign, MaterialCommunityIcons, Octicons } from "./icon";

export const quizIconMap: Record<string, { Icon: any; name: string }> = {
    "data-structures": {
        Icon: MaterialCommunityIcons,
        name: "graph-outline"
    },

    "system-design": {
        Icon: MaterialCommunityIcons,
        name: "server-network-outline"
    },

    "algorithm": {
        Icon: Octicons,
        name: "git-merge"
    }
}


export function getQuizIcon(name: string) {
    if (Object.prototype.hasOwnProperty.call(quizIconMap, name)) {
        return quizIconMap[name as keyof typeof quizIconMap];
    }

    return {
        Icon: AntDesign,
        name: "exclamation"
    };
}