import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class ModelManager
{
    decorationModel = null;
    loader = new GLTFLoader();
    modelPath = null;
    displacement = null;
    modelScale = null;

    //Method to call getModelParameters(), load the new model and return environmentPath
    async loadNewModel()
    {
        const environmentParameter = this.getModelParameters();
        const currentModelPath = this.modelPath;

        try
        {
            const model = await this.loader.loadAsync( this.modelPath );
            
            //Check if this model is still needed
            if( currentModelPath !== this.modelPath )
            {
                this.deleteModel( model.scene );
                return null;
            }
            
            this.decorationModel = model.scene;
            return environmentParameter;
        }
        catch ( loadingError )
        {
            //Check if an error message is still needed
            if ( currentModelPath !== this.modelPath )
            {
                return null;
            }

            throw new Error( "Failed to load decor item model", { cause: loadingError } );
        }
    }

    //Method to get parameters of the new model and its environment
    getModelParameters()
    {
        this.modelPath = './Models_and_tools/origami_paper_crane_on_string.glb';
        this.displacement = 2;
        this.modelScale = 0.5;

        return './Models_and_tools/ferndale_studio_01_1k.hdr';
    }

    //Method to create a copy of the new model
    createNewCopy()
    {
        return this.decorationModel.clone();
    }

    deleteModel( modelToDelete )
    {
        modelToDelete.traverse( ( child ) =>
        {
            if ( child.isMesh )
            {
                child.geometry.dispose();

                Object.values( child.material ).forEach( ( materialComponent ) =>
                {
                    //Check for material PBR-maps
                    if ( materialComponent && materialComponent.isTexture )
                    {
                        materialComponent.dispose();
                    }
                } );

                child.material.dispose();
            }
        } );
    }

    //Method to delete the current model and reset its parameters
    resetModule()
    {
        if ( this.decorationModel )
        {
            this.deleteModel( this.decorationModel );
            this.decorationModel = null;
        }

        this.modelPath = null;
        this.displacement = null;
        this.modelScale = null;
    }
}