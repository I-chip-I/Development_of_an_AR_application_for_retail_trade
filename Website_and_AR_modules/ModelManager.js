import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class ModelManager
{
    decorItemArticle = null;
    decorationModel = null;
    loader = new GLTFLoader();
    modelPath = null;
    displacement = null;
    modelScale = null;

    //Method to call getModelParameters( decorItemArticle ), load the new model and return environmentParameter
    async loadNewModel( decorItemArticle )
    {
        this.decorItemArticle = decorItemArticle;
        const currentDecorItemArticle = decorItemArticle;

        const environmentParameter = await this.getModelParameters( this.decorItemArticle );

        //Check if these model parameters are still needed
        if( currentDecorItemArticle !== this.decorItemArticle )
        {
            return null;
        }

        try
        {
            const model = await this.loader.loadAsync( this.modelPath );
            
            //Check if this model is still needed
            if( currentDecorItemArticle !== this.decorItemArticle )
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
            if ( currentDecorItemArticle !== this.decorItemArticle )
            {
                return null;
            }

            throw new Error( "Failed to load decor item model", { cause: loadingError } );
        }
    }

    //Method to get parameters of the new model and its environment from the server and return environmentPath
    async getModelParameters( decorItemArticle )
    {
        let serverResponse;

        try
        {
            const URLparameters = new URLSearchParams( window.location.search );
            const serverURL = URLparameters.get( 'server' ) || "http://localhost:8080";
            //serverResponse = await fetch( serverURL + "/api/decor-item-model-parameters?article=" + encodeURIComponent( decorItemArticle ) );
        }
        catch ( networkError )
        {
            throw new Error( "Failed to connect to the server", { cause: networkError } );
        }
        
        /*const modelParameters = await serverResponse.json();

        if ( !serverResponse.ok )
        {
            throw new Error( modelParameters.Error );
        }

        this.modelPath = modelParameters.modelPath;
        this.displacement = modelParameters.displacement;
        this.modelScale = modelParameters.modelScale;

        //return modelParameters.environmentPath;*/

        if ( decorItemArticle == "0000000001" )
        {
            this.modelPath = './Models_and_tools/origami_paper_crane_on_string.glb';
            this.displacement = 2;
            this.modelScale = 0.5;
            return './Models_and_tools/ferndale_studio_01_1k.hdr'
        }
        else
        {
            this.modelPath = './Models_and_tools/rusty_kerosene_lamp.glb';
            this.displacement = 0;
            this.modelScale = 0;
            return './Models_and_tools/ferndale_studio_01_1k.hdr'
        }
    }

    //Method to delete the current model from the program cache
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

    //Method to call deleteModel( this.decorationModel ) and reset the current model parameters
    resetModule()
    {
        this.decorItemArticle = null;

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