package Data_base_interaction_modules;

import java.util.Map;

public class DecorItemRepository
{
    private Map<String, ModelParameters> dataBaseSimulation = Map.of( "1", new ModelParameters( "./Models_and_tools/origami_paper_crane_on_string.glb", 2.0, 0.5, "./Models_and_tools/ferndale_studio_01_1k.hdr" ) );

    public ModelParameters findDecorItemData( String itemId ) 
    {
        return dataBaseSimulation.get( itemId );
    }
}