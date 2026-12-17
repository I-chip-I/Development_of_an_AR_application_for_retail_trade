import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

export class SceneManager
{
    scene = new THREE.Scene();
    renderer = new THREE.WebGLRenderer( { antialias: true, alpha: true } );
    loader = new RGBELoader();
    environmentPath = null;
    camera = new THREE.PerspectiveCamera( 55, window.innerWidth / window.innerHeight, 0.01, 20 );

    constructor()
    {
        const light = new THREE.HemisphereLight( 0xffffff, 0xbbbbff, 3 );
        light.position.set( 0.5, 1, 0.25 );
        this.scene.add( light );

        this.renderer.setPixelRatio( window.devicePixelRatio );
        this.renderer.setSize( window.innerWidth, window.innerHeight );
        this.renderer.setClearColor( 0x000000, 0 );
        this.renderer.xr.enabled = true;
        this.renderer.xr.setReferenceSpaceType( 'local-floor' );
        document.body.appendChild( this.renderer.domElement );
    }

    //Method to load the new environment
    async loadNewEnvironment( environmentPath )
    {
        this.environmentPath = environmentPath;
        const currentEnvironmentPath = this.environmentPath;

        try
        {
            const texture = await this.loader.loadAsync( this.environmentPath );

            //Check if this environment is still needed
            if( currentEnvironmentPath !== this.environmentPath )
            {
                texture.dispose();
                return;
            }

            texture.mapping = THREE.EquirectangularReflectionMapping;
            this.scene.environment = texture;

        }
        catch ( loadingError )
        {
            //Check if an error message is still needed
            if ( currentEnvironmentPath !== this.environmentPath )
            {
                return;
            }

            throw new Error( "Failed to load decor item environment", { cause: loadingError } );
        }
    }

    //Method to render the scene
    render()
    {
        this.renderer.render( this.scene, this.camera );
    }

    //Method to pause rendering and delete all objects with tag "model"
    resetModule( productCardPageClosed )
    {
        for ( let i = this.scene.children.length - 1; i >= 0; i-- ) 
        {
            const child = this.scene.children[ i ];

            if ( child.userData && child.userData.tag === "model" ) 
            {
                this.scene.remove( child );
            }
        }

        if( productCardPageClosed === true )
	    {
		    if ( this.scene.environment ) 
            {
                this.scene.environment.dispose();
                this.scene.environment = null;
            }

            this.environmentPath = null;
	    }

        this.renderer.clear();
    }
}