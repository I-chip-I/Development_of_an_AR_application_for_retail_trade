export class UIManager
{
    modelManager = null;
    sceneManager = null;
    rebootSystem = null;

    cataloguePage = document.getElementById( 'catalogue-page' );
    catalogueGrid = document.getElementById( 'catalogue-grid' );
    productCardPage = document.getElementById( 'product-card-page' );
    productCardTitle = document.getElementById( 'product-card-title' );

    ARbuttonPlaceholder = document.getElementById( 'ar-button-placeholder' );
    ARbuttonContainer = document.getElementById( 'ar-button-container' );

    messagePage = document.getElementById( 'message-page' );
    errorMessageText = document.getElementById( 'error-message-text' );
    instructionText = document.getElementById( 'instruction-text' );

    constructor( modelManager, sceneManager, rebootSystem )
    {
        this.modelManager = modelManager;
        this.sceneManager = sceneManager;
        this.rebootSystem = rebootSystem;
    }
 
    //Method to initialize event handlers for user interaction with elements of catalogue and product card interfaces
    init()
    {
        this.catalogueGrid.addEventListener( 'click', ( event ) =>
        {
            const chosenCard = event.target.closest( '.product-card' );
            
            if ( chosenCard )
            {
                const cardName = chosenCard.querySelector( '.catalogue-product-title' ).innerText;
                
                this.openProductCardPage( cardName );
            }
        } );

        this.ARbuttonPlaceholder.addEventListener( 'click', () =>
        {
            this.openMessagePage( "Scene components are still loading", "Try again in a few seconds" );
        } );

        document.getElementById( 'close-button' ).addEventListener( 'click', () =>
        {
            this.closeProductCardPage();
        } );

        document.getElementById( 'message-close-button' ).addEventListener( 'click', () =>
        {
            this.closeMessagePage();
        } );
    }

    //Method to switch the catalogue interface to the product card interface, set the product card title and call loadNewModel()
    async openProductCardPage( cardName )
    {
        this.cataloguePage.classList.add( "hidden" );
        this.productCardPage.classList.remove( "hidden" );
        this.productCardTitle.innerText = cardName;
        this.setARbutton( false );

        try
        {
            const environmentParameter = await this.modelManager.loadNewModel();

            if ( environmentParameter )
            {
                await this.sceneManager.loadNewEnvironment( environmentParameter );
                this.setARbutton( true );
            }
        }
        catch ( loadingError )
        {
            this.rebootSystem( true );

            if ( loadingError.message === "Error placeholder" )
            {
                //Error placeholder
            }
            else if ( loadingError.message === "Failed to load decor item model" )
            {
                this.openMessagePage( "Failed to load decor item model", "Try reopening the card from the catalogue" );
            }
            else
            {
                this.openMessagePage( "Failed to load decor item environment", "Try reopening the card from the catalogue" );
            }
        }
    }

    //Method to change the AR button design and position manually
    changeARButtonDesign( arButton )
    {
        arButton.style.backgroundColor = '#1a3079';
        arButton.style.color = 'white';
        arButton.style.border = 'none';
        arButton.style.borderRadius = '12px';
        arButton.style.fontWeight = '600';
        arButton.style.whiteSpace = 'nowrap';
        arButton.style.display = 'block';
        arButton.style.width = '90%';
        arButton.style.padding = '16px';
        arButton.style.boxSizing = 'border-box';
        arButton.style.position = 'relative';
        arButton.style.margin = '0';
        arButton.style.left = '50%';
        arButton.style.right = 'auto';
        arButton.style.top = 'auto';
        arButton.style.bottom = 'auto';
        arButton.style.transform = 'none';
    }

    //Method to set the AR button on the page when the components are loaded
    setARbutton( componentsLoaded )
    {
        if ( componentsLoaded )
        {
            this.ARbuttonPlaceholder.classList.add( 'hidden' );
            this.ARbuttonContainer.classList.remove( 'hidden' );
        }
        else
        {
            this.ARbuttonContainer.classList.add( 'hidden' );
            this.ARbuttonPlaceholder.classList.remove( 'hidden' );
        }
    }

    //Method to switch the product card interface to the catalogue interface and call this.rebootSystem( true )
    closeProductCardPage()
    {
        this.productCardPage.classList.add( "hidden" );
        this.cataloguePage.classList.remove( "hidden" );

        this.rebootSystem( true );
    }

    //Method to show message interface
    openMessagePage( errorMessage, instruction )
    {
        this.errorMessageText.innerText = errorMessage;
        this.instructionText.innerText = instruction;
        this.messagePage.classList.remove( 'hidden' );
    }

    //Method to hide message interface
    closeMessagePage()
    {
        this.messagePage.classList.add( 'hidden' );
    }
}