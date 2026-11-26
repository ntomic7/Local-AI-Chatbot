import {useState, useEffect} from "react";
import {fetchModels} from "../lib/api.ts";


export function useModels(){
    const [models, setModels] = useState<string[]>([]);
    const [selectedModel, setSelectedModel] = useState('');

    useEffect(() => {
        fetchModels().then((list) => {
            setModels(list);
            setSelectedModel(list[0] ?? '');
        }).catch((error) => console.error(error));
    }, []);

    return {models, selectedModel, setSelectedModel};
}