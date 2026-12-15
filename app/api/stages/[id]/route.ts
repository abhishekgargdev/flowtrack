import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check Master Stages catalog first
    const masterStage = await dataStore.getMasterStageById(id);
    if (masterStage) {
      return NextResponse.json({ success: true, data: masterStage, isMaster: true });
    }

    // Check active User Story stages
    const match = await dataStore.getStoryByStageId(id);
    if (match) {
      return NextResponse.json({
        success: true,
        data: { ...match.stage, storyNumber: match.story.storyId, storyTitle: match.story.title },
        isMaster: false,
      });
    }

    return NextResponse.json(
      { success: false, error: { code: 'NOT_FOUND', message: 'Delivery stage not found' } },
      { status: 404 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to retrieve delivery stage' } },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    // Check Master Stages catalog first
    const masterStage = await dataStore.getMasterStageById(id);
    if (masterStage) {
      const updatedMaster = await dataStore.updateMasterStage(masterStage.id, body);
      return NextResponse.json({
        success: true,
        data: updatedMaster,
        message: `Delivery stage ${updatedMaster?.name} updated successfully`,
      });
    }

    // Otherwise check Story stages
    const match = await dataStore.getStoryByStageId(id);
    if (!match) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Delivery stage not found' } },
        { status: 404 }
      );
    }

    const updated = await dataStore.updateStage(match.story.id, id, body);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Failed to update delivery stage' } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Stage ${updated.name} updated successfully`,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to update delivery stage' } },
      { status: 500 }
    );
  }
}

export const PUT = PATCH;

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check Master Stages catalog first
    const masterStage = await dataStore.getMasterStageById(id);
    if (masterStage) {
      const deletedMaster = await dataStore.deleteMasterStage(masterStage.id);
      if (deletedMaster) {
        return NextResponse.json({
          success: true,
          message: `Delivery stage ${masterStage.name} deleted successfully`,
        });
      }
    }

    // Otherwise check Story stages
    const match = await dataStore.getStoryByStageId(id);
    if (!match) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Stage not found' } },
        { status: 404 }
      );
    }

    const deleted = await dataStore.deleteStage(match.story.id, id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Failed to delete stage' } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Stage deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to delete stage' } },
      { status: 500 }
    );
  }
}
